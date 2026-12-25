// 像素页渲染：window.PIX.render(t) 返回 720×405 画布。配置放 window.PIX_CFG = { lead, bubs, who, beat, caption }
{

// 像素页：240×135 的小画布逐帧画好，再按最近邻放大 3 倍。render(t) 是纯函数，可逐帧截图。
// 时间线（秒）：0–1.5 聊天气泡；1.5 起鬼畜（和 main.js 里 playBeat 的合成音对齐，150 BPM，16 分 = 0.1 s）；4.7 盖章；到 5.9 结束
const CFG = window.PIX_CFG || {}; const W = 240, H = 135, LEAD = CFG.lead ?? 1.5, S16 = 0.1;
const lo = document.createElement('canvas'); lo.width = W; lo.height = H; const g = lo.getContext('2d', { willReadFrequently: true });
// 下面的坐标都按 1920×1080 写；实际画成 720×405（正好 3 倍），画和传都省力。放在内存里画，不和显卡来回传
const OUT = 720 / 1920; const out = document.createElement('canvas'); out.width = 720; out.height = 405; const o = out.getContext('2d', { willReadFrequently: true }); o.imageSmoothingEnabled = false;
const PAL = { navy: '#1d2c66', navy2: '#141f4d', navy3: '#2a3d86', snow: '#eef0f5', k: '#262838', w: '#f4f1ea', b: '#6fc3ff', p: '#f29bb0', r: '#d8402e', y: '#ffd36a', o: '#e8743b', o2: '#b8552a', g: '#8a8fa3', red: '#e2231a' };
// 坐在雪里低头看手机的人：黑头发、灰毛衣、深色裤子，20 × 20 格
const PERSON = [
  '......kkkkkkk.......', '....kkkkkkkkkkk.....', '...kkkkkkkkkkkkk....', '...kkkkkkkkkkkkk....', '...kksssssssskkk....',
  '...kssssssssssk.....', '...ssksssssksss.....', '...ssssssssssss.....', '....ssssppssss......', '.....ssssssss.......',
  '......ssssss........', '.......ssss.........', '....ddggggggdd......', '...dggggggggggd.....', '...gggggggggggg.....',
  '..dggggssssgggd.....', '..dggggggggggggd....', '..nnnnnnnnnnnnnnnn..', '..nnnnnnnnnnnnnnnnk.', '...nnnn.......kkkk..'];
const PSPR = { k: '#262838', s: '#f2c9a8', p: '#d98c7a', g: '#6b6f7c', d: '#4a4e5a', n: '#20253a' };
const CLAWD = [
  '..oooooooooooo..', '..oooooooooooo..', '..ookoooooookoo..', '..ookoooooookoo..', 'oooooooooooooooo',
  'oooooooooooooooo', '..oooooooooooo..', '..oooooooooooo..', '..o.o......o.o..', '..o.o......o.o..'];
const SPR = { k: PAL.k, w: PAL.w, b: PAL.b, p: PAL.p, r: PAL.r, o: PAL.o };
const sprite = (rows, x, y, s = 1, flip = false, map = SPR) => rows.forEach((row, j) => [...row].forEach((c, i) => { if (c === '.') return; g.fillStyle = map[c]; g.fillRect(Math.round(x + (flip ? row.length - 1 - i : i) * s), Math.round(y + j * s), s, s); }));
// 中文像素字：先用小号字画到临时画布，再按阈值取点，避免抗锯齿发糊
const glyphCache = new Map();
const pixText = (txt, x, y, px, col, { align = 'left', weight = 900 } = {}) => {
  const key = txt + px + weight; let m = glyphCache.get(key);
  if (!m) { const c = document.createElement('canvas'), cx = c.getContext('2d', { willReadFrequently: true }); cx.font = `${weight} ${px}px "Source Han Sans SC", "PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", sans-serif`; const w = Math.ceil(cx.measureText(txt).width) + 2; c.width = w; c.height = px + 4;
    cx.font = `${weight} ${px}px "Source Han Sans SC", "PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", sans-serif`; cx.textBaseline = 'top'; cx.fillStyle = '#fff'; cx.fillText(txt, 1, 1); const d = cx.getImageData(0, 0, w, px + 4).data; const pts = [];
    for (let j = 0; j < px + 4; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 110) pts.push([i, j]); m = { w, pts }; glyphCache.set(key, m); }
  const x0 = align === 'center' ? x - m.w / 2 : align === 'right' ? x - m.w : x; g.fillStyle = col; for (const [i, j] of m.pts) g.fillRect(Math.round(x0 + i), Math.round(y + j), 1, 1); return m.w; };
const rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const ease = (u) => 1 - Math.pow(1 - Math.min(1, Math.max(0, u)), 3);
// 场景：夜里的雪地、小屋窗户、像素雪、左边坐着的人、右边聊天窗
// 天、地、树、飘的东西跟着主题走（main.js 把 themes/index.js 里的 pixel 放进 PIX_CFG.theme）
const PX = () => CFG.theme || { sky: [PAL.navy, PAL.navy2, PAL.navy3], ground: PAL.snow, tree: '#2f6b4f', fall: 'snow', fallColor: PAL.snow };
function scene(t, opt = {}) {
  const { headBob = 0, clawdY = 0, clawdHop = false } = opt, T = PX(), snowy = T.fall === 'snow';
  g.fillStyle = T.sky[0]; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? T.sky[1] : T.sky[2]; g.fillRect(0, 96 + i * 7, W, 7); }   // 地面分层
  g.fillStyle = T.ground; g.fillRect(0, 98, W, 2); for (let i = 0; i < W; i += 6) g.fillRect(i, 97 - (i % 12 === 0 ? 1 : 0), 4, 1);
  // 远处小屋
  g.fillStyle = '#8a3a2e'; g.fillRect(14, 74, 26, 22); g.fillStyle = snowy ? PAL.snow : '#6a2a22'; for (let i = 0; i < 16; i++) g.fillRect(12 + i, 74 - i * 0.6, 30 - i * 2 + 2, 1);
  g.fillStyle = PAL.y; g.fillRect(19, 81, 6, 6); g.fillRect(29, 81, 6, 6); g.fillStyle = '#5a3a2c'; g.fillRect(21.5, 81, 1, 6); g.fillRect(19, 83.5, 6, 1);
  // 松树
  for (const [x, h] of [[52, 30], [64, 22], [204, 26], [226, 34]]) { for (let j = 0; j < h; j++) { const w = Math.round((j / h) * h * 0.55) + 1; g.fillStyle = j % 6 < 2 ? (snowy ? PAL.snow : 'rgba(255,255,255,.28)') : T.tree; if (!snowy && j % 6 < 2) { g.fillStyle = T.tree; g.fillRect(x - w / 2, 96 - h + j, w, 1); g.fillStyle = 'rgba(255,255,255,.22)'; } g.fillRect(x - w / 2, 96 - h + j, w, 1); } g.fillStyle = '#5a3a2c'; g.fillRect(x - 1, 96, 2, 3); }
  // 雪
  g.fillStyle = T.fallColor || PAL.snow;
  if (T.fall === 'snow' || T.fall === 'petal' || T.fall === 'leaf') { const n = T.fall === 'snow' ? 60 : 26, sp = T.fall === 'snow' ? 14 : 8; for (let i = 0; i < n; i++) { const x = (rnd(i) * W + t * 6 * (0.5 + rnd(i + 9)) + (T.fall === 'snow' ? 0 : Math.sin(t * 1.5 + i) * 4)) % W, y = (rnd(i + 3) * H + t * sp * (0.6 + rnd(i + 5))) % 96; g.fillRect(Math.floor(x), Math.floor(y), T.fall === 'snow' ? 1 : 2, 1); } }
  else if (T.fall === 'firefly' || T.fall === 'star') { for (let i = 0; i < 26; i++) { const on = Math.sin(t * (1.5 + rnd(i + 7) * 2) + i * 2.1) > 0.2; if (!on) continue; const x = rnd(i) * W, y = T.fall === 'star' ? rnd(i + 3) * 60 : 50 + rnd(i + 3) * 44 + Math.sin(t + i) * 3; g.fillRect(Math.floor(x), Math.floor(y), 1, 1); if (T.fall === 'star' && i % 5 === 0) { g.fillRect(Math.floor(x) - 1, Math.floor(y), 3, 1); g.fillRect(Math.floor(x), Math.floor(y) - 1, 1, 3); } } }
  // 坐在雪里看手机的人，手机发蓝光
  g.fillStyle = 'rgba(111,195,255,.25)'; g.fillRect(70, 80, 26, 18);
  sprite(PERSON.slice(0, 12), 70, 58 + headBob, 2, false, PSPR); sprite(PERSON.slice(12), 70, 58 + 24, 2, false, PSPR);
  g.fillStyle = '#20253a'; g.fillRect(84, 86, 6, 9); g.fillStyle = PAL.b; g.fillRect(85, 87, 4, 6);
  // Clawd：站在右下
  sprite(CLAWD, 150, 76 + clawdY, 2, false); if (clawdHop) { g.fillStyle = PAL.snow; g.fillRect(152, 97, 2, 1); g.fillRect(176, 97, 2, 1); }
}
// 聊天窗：右上，气泡从下往上排
let BUBS = [];
function chat(t, glitchBub = 0) {
  const X = 108, Y = 5, Wd = 126, Hd = 74; g.fillStyle = PAL.k; g.fillRect(X - 2, Y - 2, Wd + 4, Hd + 4); g.fillStyle = '#f7f3ea'; g.fillRect(X, Y, Wd, Hd);
  g.fillStyle = PAL.o; g.fillRect(X, Y, Wd, 10); pixText(CFG.who || '', X + 4, Y + 0.5, 9, '#fff', { weight: 500 }); g.fillStyle = '#fff'; g.fillRect(X + Wd - 8, Y + 4, 4, 2);
  const shown = BUBS.filter(([, t0]) => t >= t0); let y = Y + 13;
  const list = shown.slice(-4);
  for (const [txt, t0, side] of list) { const k = ease((t - t0) / 0.12), pw = txt.length * 12 + 8, bx = side === 'l' ? X + 4 : X + Wd - 4 - pw;
    g.fillStyle = PAL.k; g.fillRect(bx - 1, y - 1, pw + 2, 15); g.fillStyle = side === 'l' ? '#ffffff' : '#ffd9c2'; g.fillRect(bx, y, pw * k, 13);
    if (k > 0.6) pixText(txt, bx + 4, y, 12, PAL.k, { weight: 400 }); y += 15; }
  if (glitchBub > 0) { const bx = X + 4, pw = 56; g.fillStyle = PAL.k; g.fillRect(bx - 1, y - 1, pw + 2, 15); g.fillStyle = '#c8f5d0'; g.fillRect(bx, y, pw, 13);
    const s = Math.floor(glitchBub * 30); pixText(BEAT.join(''), bx + 4 + (s % 3) - 1, y, 12, s % 2 ? PAL.r : PAL.k, { weight: 400 }); }
}
// 鬼畜动作表（相对 LEAD 的秒数）
let BEAT = [], HITS1 = [], inited = false;
// 内容（聊天四句、鬼畜四个字）在第一次画的时候才读：main.js 启动时会先把 content/book.js 里的字放进 PIX_CFG
function initCfg() {
  inited = true; BUBS = CFG.bubs || []; BEAT = [...(CFG.beat || '哈哈哈哈')].slice(0, 4);
  HITS1 = [[0.0, BEAT[0], 0], [0.2, BEAT[0], 1], [0.4, BEAT[0], 2], [0.6, BEAT[0], 3], [0.8, BEAT[1], 4], [1.0, BEAT[1], 5]];
}
const RUN = [1.2, 1.3, 1.4, 1.5];                       // 四连谷，往上爬
const B2 = 1.6, STUT = [2.0, 2.4], SLIDE = [2.4, 2.8], STOP = [2.8, 3.2], STAMP = 3.2;
function invert() { const d = g.getImageData(0, 0, W, H); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = 255 - d.data[i]; d.data[i + 1] = 255 - d.data[i + 1]; d.data[i + 2] = 255 - d.data[i + 2]; } g.putImageData(d, 0, 0); }
function bigChar(ch, u, seed, col) { const s = 1 + 2.2 * (1 - ease(u / 0.12)); const px = Math.round(56 * s); const x = 60 + rnd(seed) * 120, y = 18 + rnd(seed + 1) * 30;
  if (px > 120) return; g.save(); pixText(ch, x, y - (px - 56) / 2, px, PAL.k, { align: 'center' }); pixText(ch, x - 2, y - 2 - (px - 56) / 2, px, col, { align: 'center' }); g.restore(); }
function stamp(u) { const s = u < 0 ? 0 : 1 + 1.4 * (1 - ease(u / 0.1)); if (!s) return; const cx = 196, cy = 104, r = 26 * s;
  g.save(); g.translate(cx, cy); g.rotate(-0.16); g.fillStyle = '#fbf3e2'; g.fillRect(-r, -r, 2 * r, 2 * r); g.strokeStyle = PAL.red; g.lineWidth = 3 * s; g.strokeRect(-r + 3 * s, -r + 3 * s, 2 * r - 6 * s, 2 * r - 6 * s); g.restore();
  if (s < 1.05) { g.save(); g.translate(cx, cy); g.rotate(-0.16); g.translate(-cx, -cy); const st = CFG.stamp || '就是如此'; pixText(st.slice(0, 2), cx, cy - 20, 18, PAL.red, { align: 'center', weight: 500 }); pixText(st.slice(2, 4), cx, cy - 1, 18, PAL.red, { align: 'center', weight: 500 }); g.restore(); } }
const renderPixel = (t) => {
  if (!inited) initCfg();
  const u = t - LEAD; let headBob = 0, clawdY = 0, inv = false, flip = false, tiles = 1, zoom = 1, shake = [0, 0], mosaic = 1, squash = 1, dark = 0, rgb = 0, slices = 0, flash = 0;
  if (u >= 0 && u < B2) { for (const [t0, , i] of HITS1) if (u >= t0 && u < t0 + 0.2) { const k = (u - t0) / 0.2; zoom = 1 + 0.12 * (1 - ease(k / 0.5)); headBob = u - t0 < 0.08 ? 3 : 0; inv = i % 2 === 1; flip = i >= 4 && i % 2 === 1; }
    for (let i = 0; i < 4; i++) if (u >= RUN[i]) { tiles = 2 ** (i + 1) > 8 ? 8 : [2, 3, 4, 6][i]; zoom = 1 + 0.06 * (1 - ease((u - RUN[i]) / 0.08)); } }
  if (u >= B2 && u < STUT[0]) { const i = Math.floor((u - B2) / S16); zoom = 1.18 - 0.04 * i; headBob = ((u - B2) % S16) < 0.05 ? 4 : 0; clawdY = -Math.round(10 * Math.sin(Math.PI * ((u - B2) % 0.2) / 0.2)); inv = i === 3; }
  if (u >= STUT[0] && u < STUT[1]) { slices = 1; rgb = 2 + Math.floor((u - STUT[0]) / 0.05); zoom = 1.25 + (u - STUT[0]) * 0.8; shake = [Math.round((rnd(Math.floor(u * 40)) - 0.5) * 6), Math.round((rnd(Math.floor(u * 40) + 5) - 0.5) * 4)]; }
  if (u >= SLIDE[0] && u < SLIDE[1]) { const k = (u - SLIDE[0]) / 0.4; mosaic = 1 + Math.floor(k * 7); zoom = 1.4 - 0.4 * k; }
  if (u >= STOP[0] && u < STAMP) { const k = (u - STOP[0]) / 0.4; squash = 1 - 0.85 * ease(k); dark = k; }
  if (u >= STAMP && u < STAMP + 0.05) flash = 1;
  if (u >= STAMP && u < STAMP + 0.3) shake = [Math.round((rnd(Math.floor(u * 60)) - 0.5) * 8 * (1 - (u - STAMP) / 0.3)), Math.round((rnd(Math.floor(u * 60) + 2) - 0.5) * 6 * (1 - (u - STAMP) / 0.3))]; if (u >= STAMP && u < STAMP + 0.3) zoom = Math.max(zoom, 1.05);
  // ---- 画小画布 ----
  const tt = u >= STUT[0] && u < STUT[1] ? LEAD + STUT[0] : t;                 // 卡顿：时间冻住
  scene(tt, { headBob, clawdY, clawdHop: clawdY < -2 }); chat(Math.min(tt, LEAD), u < 0 && t > LEAD - 0.15 ? (t - LEAD + 0.15) : u >= 0 ? 1 : 0);
  if (CFG.caption && t >= CFG.caption[0] && t < CFG.caption[1]) { const k = (t - CFG.caption[0]) / 0.5, n = Math.floor(CFG.caption[2].length * Math.min(1, k)); g.fillStyle = 'rgba(20,31,77,.85)'; g.fillRect(0, 104, W, 22);
    pixText(CFG.caption[2].slice(0, n), W / 2, 108, 12, PAL.snow, { align: 'center', weight: 400 }); }
  if (u >= 0 && u < B2) { for (const [t0, ch, i] of HITS1) if (u >= t0) bigChar(ch, u - t0, i * 7 + 1, i % 2 ? PAL.y : PAL.o); for (let i = 0; i < 4; i++) if (u >= RUN[i]) bigChar(BEAT[0], u - RUN[i], 40 + i, ['#7fe3a0', '#6fc3ff', '#f29bb0', '#ffd36a'][i]); }
  if (u >= B2 && u < STUT[1]) { const n = Math.min(4, Math.floor((u - B2) / S16) + 1); g.fillStyle = 'rgba(20,31,77,.75)'; g.fillRect(0, 34, W, 46); BEAT.slice(0, n).forEach((c, i) => pixText(c, 30 + i * 60, 34, 44, [PAL.o, PAL.y, '#7fe3a0', PAL.p][i], { align: 'center' })); }
  if (inv) invert();
  if (u >= STAMP) stamp(u - STAMP);
  // ---- 放大到输出：平铺 / 翻转 / 缩放 / 马赛克 / 压扁 / 切片错位 / 色差 ----
  o.setTransform(OUT, 0, 0, OUT, 0, 0); o.fillStyle = '#000'; o.fillRect(0, 0, 1920, 1080); o.imageSmoothingEnabled = false;
  let src = lo; if (mosaic > 1) { const m = document.createElement('canvas'); m.width = Math.ceil(W / mosaic); m.height = Math.ceil(H / mosaic); const mc = m.getContext('2d'); mc.imageSmoothingEnabled = false; mc.drawImage(lo, 0, 0, m.width, m.height); src = m; }
  const draw = (sx = 0, sy = 0, dx = 0) => { o.save(); o.translate(960 + shake[0] * 8 + dx, 540 + shake[1] * 8); o.scale(zoom * (flip ? -1 : 1), zoom * squash); o.translate(-960, -540);
    if (tiles > 1) { const tw = 1920 / tiles, th = 1080 / tiles; for (let j = 0; j < tiles; j++) for (let i = 0; i < tiles; i++) { o.save(); if ((i + j) % 2) { o.translate(i * tw + tw, j * th); o.scale(-1, 1); o.drawImage(src, 0, 0, tw, th); } else o.drawImage(src, i * tw, j * th, tw, th); o.restore(); } }
    else o.drawImage(src, 0, 0, 1920, 1080); o.restore(); };
  if (slices) { for (let k = 0; k < 9; k++) { const y0 = k * 120; o.save(); o.beginPath(); o.rect(0, y0, 1920, 120); o.clip(); draw(0, 0, (rnd(k + Math.floor(u * 20)) - 0.5) * 160); o.restore(); } }
  else draw();
  if (rgb) { o.globalCompositeOperation = 'lighter'; o.globalAlpha = 0.35; o.save(); o.filter = 'none'; o.drawImage(out, rgb * 6, 0, 1920, 1080); o.restore(); o.globalAlpha = 1; o.globalCompositeOperation = 'source-over'; }
  if (dark) { o.fillStyle = `rgba(0,0,0,${0.85 * dark})`; o.fillRect(0, 0, 1920, 1080); }
  if (squash < 0.6) { const a = (0.6 - squash) / 0.45, h = Math.max(8, 1080 * squash * 0.25); o.fillStyle = `rgba(255,246,226,${0.75 * a})`; o.fillRect(0, 540 - h / 2, 1920, h); }
  if (flash) { o.fillStyle = '#fff'; o.fillRect(0, 0, 1920, 1080); }
  // 扫描线
  o.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < 1080; y += 8) o.fillRect(0, y + 6, 1920, 2);
  return out;
};
window.PIX = { render: renderPixel, ready: document.fonts.load('900 12px "Source Han Sans SC"').then(() => document.fonts.load('400 12px "Source Han Sans SC"')).then(() => document.fonts.load('500 18px "Source Han Sans SC"')) };

}
