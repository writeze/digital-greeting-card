// 实录音效：assets/sfx/ 里一组很短的录音，来源见 NOTICE-ASSETS.md。
// 名字 → [文件, 音量, 随机变调（半音，上下各这么多）]。同名有几个文件就轮着放，不连着放同一个。
// 文件是空的、还没加载好或者加载失败时 play() 返回 false，由调用的地方改放 paper-sound.js 合成的纸声。
const BANK = {
  thump: [['thump-1', 'thump-2', 'thump-3'], 0.21, 1], // 书落到桌上、封面合上
  land: [['land-1', 'land-2', 'land-3'], 0.13, 2], // Clawd 落地、东西碰一下
  tick: [['tick'], 0.1, 0.6], // 按钮按下去
  on: [['on'], 0.14, 0.4], off: [['off'], 0.125, 0.4], // 开关
  triangle: [['triangle'], 0.085, 0], // 彩球、打招呼
  ding: [['ding'], 0.09, 0], // 手机亮了
  turn: [[], 0.3, 1.2], cover: [[], 0.34, 0.8], slide: [[], 0.2, 1.5], stand: [[], 0.22, 1.5], peel: [[], 0.2, 1], // 纸声：等录音
};
const PACKED = typeof window !== 'undefined' && window.__SFX; // 打包成一个文件时，录音写在网页里

export class Foley {
  constructor(sfx) { this.sfx = sfx; this.buf = new Map(); this.last = {}; this.at = {}; this.wait = null; }
  /** 先把文件取回来（不需要声音设备），第一次点击之后再解码。 */
  fetch() {
    return this.wait || (this.wait = Promise.all([...new Set(Object.values(BANK).flatMap((b) => b[0]))].map(async (n) => {
      try { const r = await fetch(PACKED ? PACKED[n] : `assets/sfx/${n}.mp3`); return r.ok ? [n, await r.arrayBuffer()] : null; } catch (e) { return null; }
    })));
  }
  async load(ctx) {
    if (this.ctx === ctx) return; this.ctx = ctx;
    for (const it of await this.fetch()) if (it && !this.buf.has(it[0])) ctx.decodeAudioData(it[1], (b) => this.buf.set(it[0], b), () => {}); // Safari 旧版本只认回调写法
  }
  play(name, { gain = 1, pan = 0, rate = 1, gap = 0.05 } = {}) {
    const [files, level, vary] = BANK[name], { ctx, chain, muted } = this.sfx; if (!files.length || !ctx || ctx.state !== 'running') return false;
    if (muted) return true;
    let i = Math.floor(Math.random() * files.length); if (files.length > 1 && i === this.last[name]) i = (i + 1) % files.length;
    const b = this.buf.get(files[i]); if (!b) return false;
    const now = ctx.currentTime; if (now - (this.at[name] ?? -9) < gap) return true; this.at[name] = now; this.last[name] = i;
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = rate * 2 ** ((Math.random() * 2 - 1) * vary / 12); g.gain.value = level * gain; s.connect(g);
    if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-0.5, Math.min(0.5, pan)); g.connect(p); p.connect(chain.bus); } else g.connect(chain.bus);
    s.start(now + 0.002); return true;
  }
}
