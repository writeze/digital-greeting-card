// 书里的文案、每一页的画面和立体件。所有图都经过 art(key, …)：
// 开发时现画（用本机字体）；打包时把画好的图存成图片嵌进 HTML，手机上不依赖字体。
// 字、照片、角色说的话都在 content/book.js，这里只管怎么画。
import { CLOTHS, SC, paintCover } from './cover-art.js';
import { leather, paintTome, paintWindow } from './tome.js';
import B from '../content/book.js';
import THEMES from '../themes/index.js';
const PG = B.pages;
const EN = B.lang === 'en';
// Laugh page: the big comic "ha" letters and the three speech bubbles
const HA = EN ? 'HA' : '哈', HA_SIZE = EN ? 0.62 : 1;
const HA_BUBBLES = EN ? ['HAHA', 'HA!', 'HAHAHA'] : ['哈哈', '哈', '哈哈哈'];
const QS = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
// 主题：内容文件里的 theme，开发时 ?theme= 可以临时换；?fall= 可单独换飘落物
const BASE_TH = THEMES[QS.get('theme')] || THEMES[typeof window !== 'undefined' && window.__THEME] || THEMES[B.theme] || THEMES.winter;
const FALL_OV = QS.get('fall') || B.fallOverride;
export const TH = FALL_OV ? { ...BASE_TH, fall: FALL_OV } : { ...BASE_TH };
export const CV = (typeof window !== 'undefined' && window.__cv) || +QS.get('cv') || 0; if (CV) TH.cover = { ...TH.cover, cloth: CLOTHS[CV] }; // 封面定样：?cv=1|2|3
const TP = TH.pages;

// 预制节日/主题绘本贴纸包（透明 WebP，MIT 许可），支持通过 ?stickers= 或 B.stickerPack 切换，也可叠加用户上传的 B.customStickers
export const STICKER_PACKS = {
  christmas: ['assets/stickers/christmas/tree.webp', 'assets/stickers/christmas/cocoa.webp', 'assets/stickers/christmas/bell.webp'],
  newyear: ['assets/stickers/newyear/lantern.webp', 'assets/stickers/newyear/hongbao.webp', 'assets/stickers/newyear/tangerine.webp'],
  birthday: ['assets/stickers/birthday/hat.webp', 'assets/stickers/birthday/cupcake.webp', 'assets/stickers/birthday/gift.webp'],
  cute: ['assets/stickers/cute/camera.webp', 'assets/stickers/cute/bear.webp', 'assets/stickers/cute/letter.webp'],
  // 四季和旅行：和 themes 里同名的配色搭着用（?theme=spring&stickers=spring）
  spring: ['assets/stickers/spring/kite.webp', 'assets/stickers/spring/sakura.webp', 'assets/stickers/spring/wateringcan.webp'],
  summer: ['assets/stickers/summer/watermelon.webp', 'assets/stickers/summer/popsicle.webp', 'assets/stickers/summer/sunhat.webp'],
  autumn: ['assets/stickers/autumn/maple.webp', 'assets/stickers/autumn/acorn.webp', 'assets/stickers/autumn/pumpkin.webp'],
  travel: ['assets/stickers/travel/suitcase.webp', 'assets/stickers/travel/hotair.webp', 'assets/stickers/travel/compass.webp'],
  mix: [
    'assets/stickers/christmas/tree.webp', 'assets/stickers/christmas/bell.webp',
    'assets/stickers/newyear/lantern.webp', 'assets/stickers/newyear/hongbao.webp',
    'assets/stickers/birthday/cupcake.webp', 'assets/stickers/birthday/hat.webp',
    'assets/stickers/cute/camera.webp', 'assets/stickers/cute/bear.webp', 'assets/stickers/cute/letter.webp',
    'assets/stickers/spring/kite.webp', 'assets/stickers/summer/watermelon.webp', 'assets/stickers/autumn/maple.webp', 'assets/stickers/travel/hotair.webp',
  ],
};
export function stickerSources() {
  const pack = QS.get('stickers') ?? B.stickerPack ?? (BASE_TH === THEMES.newyear ? 'newyear' : '');
  if (pack === 'none') return [];
  // laser：镭射贴纸，不用图片；classic：以前的纯色印刷贴纸
  const list = [];
  if (Array.isArray(B.customStickers)) list.push(...B.customStickers.filter(Boolean));
  if (pack && pack !== 'theme' && STICKER_PACKS[pack]) list.push(...STICKER_PACKS[pack]);
  return list;
}
// ?slots：页面上用虚线框标出每段字对应内容文件里的哪一项，改字时对照用
const SLOTS = QS.has('slots') ? new Map() : null;
if (SLOTS) { const walk = (o, path) => { if (typeof o === 'string') { if (o.length > 1 && !SLOTS.has(o)) SLOTS.set(o, path); } else if (Array.isArray(o)) o.forEach((v, i) => walk(v, `${path}[${i}]`)); else if (o && typeof o === 'object') for (const k of Object.keys(o)) if (k !== 'assets' && k !== 'clawd') walk(o[k], path ? `${path}.${k}` : k); }; walk(B, ''); }
// '#rrggbb' + 透明度 → rgba()
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

export const BOOK = CV === 5 ? { W: 19, D: 26, over: 0.8, tCover: 0.38 } : { W: 19, D: 26, over: 0.45, tCover: 0.34 }; // over：硬壳比书页大一圈，翻开时四周露出皮边
export const NLEAF = 8;
// 每个跨页是第几个。加页、换顺序只改这里和 FACE
export const SP = { cover: 0, toc: 1, screen: 2, laugh: 3, photo: 4, launch: 5, wish: 6, finale: 7, end: 8 };
const CW = BOOK.W + BOOK.over, CD = BOOK.D + BOOK.over * 2;
export const PAGE_PX = [1024, Math.round(1024 * BOOK.D / BOOK.W)];
export const COVER_PX = [1024, Math.round(1024 * CD / CW)];
export const PPC = 44; // 立体件每厘米多少像素

export const FONT = {
  hand: '"Hand", "LXGW WenKai", "Kaiti SC", "STKaiti", "KaiTi", cursive',
  serif: '"Songti SC", "STSong", "Noto Serif CJK SC", "SimSun", serif',
  serifEn: '"Iowan Old Style", "Baskerville", Georgia, serif',
  sans: '"PingFang SC", -apple-system, "Microsoft YaHei", "Segoe UI", Roboto, "Noto Sans CJK SC", sans-serif',
  mono: '"SF Mono", ui-monospace, Menlo, Consolas, monospace',
};
const INK = '#2b2622', MUTE = '#8b8279', RED = '#d8402e', PAPER = '#f7f2e8', PINK = '#f0a5b3';

// ---------------------------------------------------------------- 文案（要改字就改这里）
export const COPY = {
  bubbles: PG.screen.bubbles,
  pixBubs: PG.screen.chat,
  clawd: B.clawd,
  // 戳一下 Clawd，它会跳过去替你做这一页的事。第一句是做之前说的，第二句是做完说的
  clawdTask: EN ? {
    open: ['✻ Opening…', ''], next: ['✻ Turning page…', ''],
    laugh: ['✻ Tickling…', ''], slide: ['✻ Next slide…', ''],
    screen: ['✻ Tapping screen…', '✓ Playing.'], photo: ['✻ Zooming in…', ''],
    relight: ['✻ Relighting…', '✓ Lit!'], mic: ['✻ Turning on mic…', '✓ Blow now!'], self: ['Blow them out yourself!', ''],
    gift: ['✻ Opening gift…', '✓ Ta-da!'], balloon: ['✻ Popping…', ''], restart: ['✻ Back to start…', ''],
  } : {
    open: ['✻ 帮你翻开…', ''], next: ['✻ 帮你翻页…', ''],
    laugh: ['✻ 帮你挠一下…', ''], slide: ['✻ 帮你翻下一张…', ''],
    screen: ['✻ 帮你点屏幕…', '✓ 在放了。'], photo: ['✻ 帮你打开大图…', ''],
    relight: ['✻ 帮你重新点上…', '✓ 点好了。'], mic: ['✻ 帮你开麦克风…', '✓ 开了，对着它吹。'], self: ['蜡烛得你自己吹。', ''],
    gift: ['✻ 帮你拆礼物…', '✓ 拆开了。'], balloon: ['✻ 帮你戳气球…', ''], restart: ['✻ 帮你翻回开头…', ''],
  },
  wished: PG.wish.wished,
  phone: PG.intro.phone || null,
  slides: PG.launch.slides,
  laughs: PG.laugh.counter,
  photo: PG.photo.lightbox,
};

export const SPREADS = B.spreads;
// 这本书是哪年做的：封底、邮戳、右上角的小字。分享链接和打包时会记下来，过了年再打开也不变
export const YEAR = B.year || new Date().getFullYear();
// 书侧面的索引标签：贴在哪一张上、跳到第几个跨页
export const TABS = [
  { leaf: 2, spread: 2, color: TH.tabs[0], label: '1' },
  { leaf: 3, spread: 3, color: TH.tabs[1], label: '2' },
  { leaf: 4, spread: 4, color: TH.tabs[2], label: '3' },
  { leaf: 5, spread: 5, color: TH.tabs[3], label: '4' },
  { leaf: 6, spread: 6, color: TH.tabs[4], label: '5' },
  { leaf: 7, spread: 7, color: TH.tabs[5], label: '6' },
];

// ---------------------------------------------------------------- 画布登记
const BAKED = (typeof window !== 'undefined' && window.__BAKED) || null;
export const ART = {}; // key -> canvas（打包时导出）
export function art(key, w, h, draw) {
  if (BAKED && BAKED[key]) return BAKED[key];
  const c = cv(w, h), go = () => { draw(c.getContext('2d'), w, h); if (CV === 5 && /^face\d+$/.test(key) && key !== 'face0') old(c, +key.slice(4)); }, was = seen.now; seen.now = new Set(); go();
  if (seen.now.size) REDO.set(c, { on: seen.now, go: () => { c.width = w; go(); } }); for (const x of was || []) seen.now.add(x); seen.now = was; ART[key] = c; return c;
}
// 哪些画布用到了缩略图：画的时候记下来，原图到了照原样重画一遍。直接拿缩略图当贴图用的（书脊），on 里只有它自己、没有 go，换一下图就行
export const REDO = new Map(), seen = { now: null };
export function watchLate(on) {
  const P = CanvasRenderingContext2D.prototype; if (!on) { if (seen.di) P.drawImage = seen.di; seen.di = null; return; }
  const di = seen.di = P.drawImage; P.drawImage = function (im, ...a) { if (im._late && seen.now) seen.now.add(im); return di.call(this, im, ...a); };
}
// 书页做旧：颜色收一点，纸发黄，四边发暗，有几块水渍
function old(c, f) {
  const g = c.getContext('2d'), w = c.width, h = c.height, cover = f === 1 || f >= 2 * NLEAF - 2, m = cover ? w * 0.052 : 0; if (f === 2 * NLEAF - 1) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(f === 1 ? m : 0, m, w - (cover ? m : 0), h - 2 * m); g.clip();
  g.globalCompositeOperation = 'saturation'; g.globalAlpha = 0.12; g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'multiply'; g.fillStyle = '#fcf6e9'; g.fillRect(0, 0, w, h); rnd(f * 37 + 5);
  for (let i = 0; i < 16; i++) { const x = rnd() * w, y = rnd() * h, r = 90 + rnd() * 260, a = 0.02 + rnd() * 0.035, v = g.createRadialGradient(x, y, 0, x, y, r); v.addColorStop(0, `rgba(150,100,48,${a})`); v.addColorStop(1, 'rgba(150,100,48,0)'); g.fillStyle = v; g.fillRect(x - r, y - r, r * 2, r * 2); }
  for (const [x0, y0, x1, y1] of [[0, 0, 0, 90], [0, h, 0, h - 90], [0, 0, 80, 0], [w, 0, w - 80, 0]]) { const v = g.createLinearGradient(x0, y0, x1, y1); v.addColorStop(0, 'rgba(140,92,44,.22)'); v.addColorStop(0.3, 'rgba(150,104,56,.07)'); v.addColorStop(1, 'rgba(130,82,36,0)'); g.fillStyle = v; g.fillRect(0, 0, w, h); }
  g.restore(); grain(g, w, h, 0.1);
}
export function cv(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
let rs = 1;
const rnd = (seed) => { if (seed !== undefined) rs = seed; rs = (rs * 16807) % 2147483647; return rs / 2147483647; };

// ---------------------------------------------------------------- 画图小工具
let noise;
export function grain(g, w, h, a = 0.06) {
  if (!noise) { noise = cv(256, 256); const n = noise.getContext('2d'), id = n.createImageData(256, 256); rnd(7); for (let i = 0; i < id.data.length; i += 4) { const v = 110 + rnd() * 140; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } n.putImageData(id, 0, 0); }
  g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'multiply'; g.fillStyle = g.createPattern(noise, 'repeat'); g.fillRect(0, 0, w, h); g.restore();
}
function fibers(g, w, h, n = 60, seed = 3) {
  rnd(seed); g.save(); g.lineWidth = 1;
  for (let i = 0; i < n; i++) { const x = rnd() * w, y = rnd() * h, a = rnd() * 6.28, l = 6 + rnd() * 18; g.strokeStyle = `rgba(120,100,80,${0.04 + rnd() * 0.05})`; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 3, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  g.restore();
}
function paper(g, w, h, spine = 'left', tone = PAPER) {
  g.fillStyle = tone; g.fillRect(0, 0, w, h); grain(g, w, h, 0.07); fibers(g, w, h);
  const sx = spine === 'left' ? 0 : w, gr = g.createLinearGradient(sx, 0, spine === 'left' ? 90 : w - 90, 0);
  gr.addColorStop(0, 'rgba(90,70,50,0.16)'); gr.addColorStop(1, 'rgba(90,70,50,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
}
function txt(g, s, x, y, { size = 30, font = FONT.sans, weight = 400, color = INK, align = 'left', lh = 1.45, rot = 0, spacing = 0, style = '' } = {}) {
  g.save(); g.translate(x, y); if (rot) g.rotate(rot);
  g.font = `${style} ${weight} ${size}px ${font}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'alphabetic';
  if ('letterSpacing' in g) g.letterSpacing = spacing + 'px';
  String(s).split('\n').forEach((l, i) => g.fillText(l, 0, i * size * lh));
  if (SLOTS && SLOTS.has(String(s))) {
    const L = String(s).split('\n'), tw = Math.max(...L.map((l) => g.measureText(l).width)), x0 = align === 'center' ? -tw / 2 : align === 'right' ? -tw : 0, y0 = -size * 0.92, hh = size * (lh * (L.length - 1) + 1.15);
    g.setLineDash([10, 7]); g.lineWidth = 3; g.strokeStyle = '#1a73e8'; g.strokeRect(x0 - 10, y0 - 8, tw + 20, hh + 16); g.setLineDash([]);
    const tag = SLOTS.get(String(s)); g.font = `600 22px ${FONT.mono}`; g.letterSpacing = '0px'; const lw = g.measureText(tag).width + 16;
    g.fillStyle = '#1a73e8'; g.fillRect(x0 - 10, y0 - 40, lw, 32); g.fillStyle = '#ffffff'; g.textAlign = 'left'; g.fillText(tag, x0 - 2, y0 - 16);
  }
  g.restore();
}
// 一行字放不下 maxW 就把字号缩小（多行取最长的一行）
function fitSize(text, font, weight, size, maxW, style = '') {
  const m = cv(4, 4).getContext('2d'); m.font = `${style} ${weight} ${size}px ${font}`;
  const tw = Math.max(...String(text).split('\n').map((l) => m.measureText(l).width)); return tw > maxW ? Math.floor(size * maxW / tw) : size;
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function tape(g, x, y, w, h, rot, kind = 'gingham', seed = 5) {
  g.save(); g.translate(x, y); g.rotate(rot); rnd(seed);
  g.beginPath(); g.moveTo(0, 0);
  for (let i = 0; i <= 6; i++) g.lineTo(w * i / 6, (i % 2 ? 3 : -2) * rnd());
  for (let i = 0; i <= 5; i++) g.lineTo(w + (i % 2 ? 4 : -3) * rnd(), h * i / 5);
  for (let i = 6; i >= 0; i--) g.lineTo(w * i / 6, h + (i % 2 ? 3 : -2) * rnd());
  for (let i = 5; i >= 0; i--) g.lineTo((i % 2 ? -4 : 3) * rnd(), h * i / 5);
  g.closePath(); g.clip();
  if (kind === 'gingham') {
    g.fillStyle = '#fbf3ef'; g.fillRect(-5, -5, w + 10, h + 10); const s = 16;
    g.fillStyle = 'rgba(214,58,58,0.55)'; for (let i = -1; i < w / s + 1; i += 2) g.fillRect(i * s, -5, s, h + 10);
    for (let j = -1; j < h / s + 1; j += 2) g.fillRect(-5, j * s, w + 10, s);
  } else { g.fillStyle = kind; g.fillRect(-5, -5, w + 10, h + 10); g.fillStyle = 'rgba(255,255,255,0.25)'; for (let i = 0; i < w; i += 14) g.fillRect(i, -5, 5, h + 10); }
  g.globalAlpha = 0.18; grain(g, w, h, 0.5); g.restore();
}
function sticky(g, x, y, w, h, rot, text, color = '#ffe07a') {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.shadowColor = 'rgba(60,40,20,0.22)'; g.shadowBlur = 10; g.shadowOffsetY = 4; g.fillStyle = color; g.fillRect(0, 0, w, h); g.shadowColor = 'transparent';
  grain(g, w, h, 0.08); txt(g, text, 22, 52, { size: 30, font: FONT.hand, color: '#3d3427', lh: 1.35 }); g.restore();
}
function circled(g, num, unit, x, y, red = RED) {
  g.save(); g.strokeStyle = red; g.lineWidth = 3; g.globalAlpha = 0.9;
  for (let k = 0; k < 2; k++) { g.beginPath(); g.ellipse(x + k * 2, y + k, 50 - k * 2, 46 + k * 3, 0.2 * k - 0.1, 0.3 + k, 0.3 + k + Math.PI * 1.96); g.stroke(); }
  g.restore();
  txt(g, num, x, y + 10, { size: 44, font: FONT.serifEn, color: red, align: 'center' });
  txt(g, unit, x, y + 36, { size: 24, font: FONT.hand, weight: 600, color: red, align: 'center' });
}
function header(g, no, title, sub, num, unit, { ink = INK, soft = '#6a6058', red = RED } = {}) {
  txt(g, no, 92, 140, { size: 28, weight: 600, color: red, spacing: 1 });
  txt(g, title, 90, 236, { size: 82, font: FONT.serif, weight: 700, color: ink });
  txt(g, sub, 94, 304, { size: 40, font: FONT.hand, color: soft });
  circled(g, num, unit, 905, 170, red);
}
function sealStamp(g, text, x, y, size, rot, alpha = 0.88) {
  g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = alpha;
  g.strokeStyle = '#d0281c'; g.lineWidth = size * 0.06; rr(g, -size / 2, -size / 2, size, size, size * 0.08); g.stroke();
  g.fillStyle = '#d0281c'; g.font = `900 ${size * 0.36}px ${FONT.serif}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const sp = text.indexOf(' '), [a, b] = sp > 0 ? [text.slice(0, sp), text.slice(sp + 1)] : [text.slice(0, 2), text.slice(2)]; // 英文按单词分两行
  { const wd = Math.max(g.measureText(a).width, g.measureText(b).width), mx = size * 0.84; if (wd > mx) g.font = `900 ${size * 0.36 * mx / wd}px ${FONT.serif}`; } g.fillText(a, 0, -size * 0.19); g.fillText(b, 0, size * 0.21);
  g.globalCompositeOperation = 'destination-out'; rnd(9); for (let i = 0; i < 120; i++) { g.globalAlpha = rnd() * 0.5; g.fillRect((rnd() - 0.5) * size, (rnd() - 0.5) * size, 2 + rnd() * 4, 2 + rnd() * 3); }
  g.restore();
}
// 手帐里随手画的小东西：线条画，同一笔描两遍，看起来像笔画的
function doodle(g, kind, x, y, s, rot = 0, color = 'rgba(70,58,50,0.72)', seed = 1) {
  rnd(seed); g.save(); g.translate(x, y); g.rotate(rot); g.strokeStyle = color; g.lineWidth = Math.max(2.4, s * 0.06); g.lineCap = g.lineJoin = 'round';
  const j = () => (rnd() - 0.5) * s * 0.05;
  for (let pass = 0; pass < 2; pass++) {
    g.beginPath();
    if (kind === 'star') { for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 4 / 5; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * s * 0.5 + j(), Math.sin(a) * s * 0.5 + j()); } }
    else if (kind === 'spark') { for (const [a, b] of [[0, 1], [1, 0]]) { g.moveTo(-a * s * 0.5 + j(), -b * s * 0.5 + j()); g.quadraticCurveTo(j(), j(), a * s * 0.5 + j(), b * s * 0.5 + j()); } g.moveTo(s * 0.32, -s * 0.42); g.lineTo(s * 0.32 + 1, -s * 0.42 + 1); }
    else if (kind === 'snow') { for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3, c = Math.cos(a) * s * 0.5, d = Math.sin(a) * s * 0.5; g.moveTo(-c + j(), -d + j()); g.lineTo(c + j(), d + j()); for (const e of [-1, 1]) { const ex = c * 0.62 * e, ey = d * 0.62 * e, na = a + Math.PI / 2; g.moveTo(ex, ey); g.lineTo(ex + Math.cos(na) * s * 0.12 + c * 0.2 * e, ey + Math.sin(na) * s * 0.12 + d * 0.2 * e); g.moveTo(ex, ey); g.lineTo(ex - Math.cos(na) * s * 0.12 + c * 0.2 * e, ey - Math.sin(na) * s * 0.12 + d * 0.2 * e); } } }
    else if (kind === 'heart') { g.moveTo(j(), s * 0.42); g.bezierCurveTo(-s * 0.62, -s * 0.05, -s * 0.3, -s * 0.55, j(), -s * 0.18); g.bezierCurveTo(s * 0.3, -s * 0.55, s * 0.62, -s * 0.05, j(), s * 0.42); }
    else if (kind === 'smile') { g.ellipse(j(), j(), s * 0.5, s * 0.46, 0, 0, Math.PI * 2); g.moveTo(-s * 0.2, s * 0.08); g.quadraticCurveTo(0, s * 0.28, s * 0.2, s * 0.08); g.moveTo(-s * 0.16, -s * 0.12); g.lineTo(-s * 0.15, -s * 0.1); g.moveTo(s * 0.16, -s * 0.12); g.lineTo(s * 0.17, -s * 0.1); }
    else if (kind === 'swirl') { for (let i = 0; i <= 40; i++) { const t = i / 40, a = t * Math.PI * 3.2, r = s * 0.08 + t * s * 0.42; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r + j() * 0.3, Math.sin(a) * r * 0.8 + j() * 0.3); } }
    g.stroke(); g.globalAlpha = 0.45;
  }
  g.restore();
}
function dotGrid(g, x0, y0, x1, y1, step = 34) { g.fillStyle = 'rgba(120,105,90,0.32)'; for (let y = y0; y <= y1; y += step) for (let x = x0; x <= x1; x += step) { g.beginPath(); g.arc(x, y, 2.1, 0, 6.29); g.fill(); } }
function dottedHeart(g, x, y, s) {
  g.fillStyle = 'rgba(214,58,58,0.8)';
  for (let j = -6; j <= 6; j++) for (let i = -7; i <= 7; i++) {
    const u = i / 6, v = -j / 6, f = (u * u + v * v - 1) ** 3 - u * u * v * v * v;
    if (f < 0 && (i + j) % 2 === 0) { g.beginPath(); g.arc(x + i * s, y + j * s, s * 0.32, 0, 6.29); g.fill(); }
  }
}
function cloth(g, w, h, base = TH.cover.cloth) {
  if (CV === 5 && base === TH.cover.cloth) { g.drawImage(leather('', ...COVER_PX), 0, 0, w, h); return; }
  const dk = TH.cover.dark; g.fillStyle = base; g.fillRect(0, 0, w, h);
  g.globalAlpha = 0.07; for (let y = 0; y < h; y += 3) { g.fillStyle = y % 6 ? '#fff' : dk; g.fillRect(0, y, w, 1); }
  for (let x = 0; x < w; x += 3) { g.fillStyle = x % 6 ? '#fff' : dk; g.fillRect(x, 0, 1, h); }
  g.globalAlpha = 1; grain(g, w, h, 0.1);
  const v = g.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w * 0.85); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, rgba(TH.cover.dark, 0.3)); g.fillStyle = v; g.fillRect(0, 0, w, h);
}
function endpaper(g, w, h, spine, tone = '#f8f3ea') { cloth(g, w, h); const m = CV === 5 ? 50 : 24; g.save(); g.translate(spine === 'left' ? 4 : m, m); paper(g, w - m - 4 - (spine === 'left' ? m - 4 : 0), h - m * 2, spine, tone); g.restore(); }
function snowGround(g, w, h, top = 0.58, seed = 11) {
  rnd(seed); const y0 = h * top;
  for (let k = 0; k < 3; k++) {
    g.fillStyle = TP.photo.ground[k]; g.beginPath(); g.moveTo(0, h);
    for (let x = 0; x <= w; x += 32) g.lineTo(x, y0 + k * 60 + Math.sin(x / 140 + k * 2 + rnd()) * 26 + rnd() * 8);
    g.lineTo(w, h); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(140,160,185,0.25)'; g.lineWidth = 2; g.stroke();
  }
}
// 旅行主题：地上画一条虚线路线，终点一个图钉
function routeLine(g, x0, y0, x1, y1) {
  g.save(); g.strokeStyle = TP.photo.trail; g.lineWidth = 6; g.setLineDash([16, 14]); g.lineCap = 'round';
  g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0 + (x1 - x0) * 0.2, y0 - 120, x1 - (x1 - x0) * 0.4, y1 + 120, x1, y1); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#d9533a'; g.beginPath(); g.arc(x1, y1 - 34, 20, Math.PI * 0.8, Math.PI * 2.2); g.lineTo(x1, y1); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x1, y1 - 34, 8, 0, 6.29); g.fill(); g.restore();
}
// 雪地上的一串脚印：左右交替的小鞋印，鞋尖朝着走的方向
function stepTrail(g, x0, y0, x1, y1, n = 7) {
  if (TP.photo.route) return routeLine(g, x0, y0, x1, y1);
  g.fillStyle = TP.photo.trail; const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), s = i % 2 ? 1 : -1, x = x0 + (x1 - x0) * t + nx * s * 13, y = y0 + (y1 - y0) * t + ny * s * 13;
    g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2); g.beginPath(); g.ellipse(0, -6, 8, 12, 0, 0, 6.29); g.fill(); g.beginPath(); g.ellipse(0, 13, 6.5, 6, 0, 0, 6.29); g.fill(); g.restore();
  }
}
function pawTrail(g, x0, y0, x1, y1, n = 7) {
  g.fillStyle = 'rgba(150,165,185,0.45)';
  for (let i = 0; i < n; i++) { const t = i / (n - 1), x = x0 + (x1 - x0) * t + (i % 2 ? 14 : -14), y = y0 + (y1 - y0) * t; g.beginPath(); g.ellipse(x, y, 9, 11, 0, 0, 6.29); g.fill(); for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x - 9 + k * 9, y - 14, 4, 0, 6.29); g.fill(); } }
}

// ---------------------------------------------------------------- 手帐拼贴：撕纸、贴纸、碎纸、放射纹
// 撕出来的边：沿折线每隔十来个像素抖一下
function jag(pts, step, amp) {
  const out = []; let drift = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length], L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / step)), nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    for (let k = 0; k < n; k++) { drift = drift * 0.82 + (rnd() - 0.5) * amp; const o = drift + (rnd() - 0.5) * amp * 0.5; out.push([x0 + (x1 - x0) * k / n + nx * o, y0 + (y1 - y0) * k / n + ny * o]); }
  }
  return out;
}
const trace = (g, P) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
// 一张撕下来贴上去的彩纸：底下有影子，撕口露一条白色纸芯。deco 在纸上画花纹
function torn(g, pts, color, { seed = 1, amp = 9, lip = 9, deco = null } = {}) {
  rnd(seed * 97 + 13); const A = jag(pts, 9, amp), B = jag(pts, 9, amp * 0.8);
  g.save(); g.shadowColor = 'rgba(60,35,25,0.34)'; g.shadowBlur = 16; g.shadowOffsetY = 5; g.fillStyle = g.strokeStyle = '#fffdf8'; g.lineJoin = 'round'; g.lineWidth = lip * 2; trace(g, A); g.stroke(); g.shadowColor = 'transparent'; g.fill(); g.restore();
  g.save(); trace(g, B); g.clip(); g.fillStyle = color; g.fillRect(-60, -60, g.canvas.width + 120, g.canvas.height + 120); deco?.(g); grain(g, g.canvas.width, g.canvas.height, 0.09); g.restore();
}
// 上边一条、下边一条：ys 是从左到右的高度
const band = (w, ys, yEnd) => { const n = ys.length - 1; return [...ys.map((y, i) => [-30 + (w + 60) * i / n, y]), [w + 30, yEnd], [-30, yEnd]]; };
function checks(g, w, h, y0 = 0, s = 42, color = TP.intro.check) { g.fillStyle = color; for (let x = 0; x < w; x += s * 2) g.fillRect(x, y0, s, h); for (let y = y0; y < h; y += s * 2) g.fillRect(0, y, w, s); }
function polka(g, w, h, color, step = 54, r = 8, y0 = 0) { g.fillStyle = color; for (let j = 0, y = y0; y < h; j++, y += step / 2) for (let x = j % 2 ? step / 2 : 0; x < w + step; x += step) { g.beginPath(); g.arc(x, y, r, 0, 6.29); g.fill(); } }
// 页面上飘的东西，按主题换：雪、花瓣、落叶、泡泡、小星星。pixel：画成像素方块（第一章那幅像素画用）
const FALL_COL = { petal: ['#f7b6c6', '#fbd3dd', '#f39ab0'], leaf: ['#e8955a', '#d9662f', '#f2c14e', '#b8502a'], star: ['#fff3c4', '#ffffff', '#ffd36a'] };
const HEAD_BOX = [70, 80, 600, 326]; // 页眉写字的地方，飘落物避开，免得和字混在一起
function snowfall(g, w, y0, y1, n, seed, color = '#ffffff', pixel = false, skip = null) {
  const k = TH.fall; if (k === 'none') return; rnd(seed);
  for (let i = 0; i < n; i++) {
    const x = rnd() * w, y = y0 + rnd() * (y1 - y0), r = 3 + rnd() * 7, rot = rnd() * 6.28, cols = FALL_COL[k], c = cols ? cols[(rnd() * cols.length) | 0] : color;
    g.globalAlpha = 0.55 + rnd() * 0.45; g.fillStyle = g.strokeStyle = c;
    if (skip && x > skip[0] && y > skip[1] && x < skip[2] && y < skip[3]) continue;
    if (pixel) { const s = 8 * (1 + (rnd() * 2 | 0)), px = Math.round(x / 8) * 8, py = Math.round(y / 8) * 8; if (k === 'star') { g.fillRect(px, py - 8, 8, 24); g.fillRect(px - 8, py, 24, 8); } else if (k === 'bubble') { g.strokeStyle = color; g.lineWidth = 4; g.strokeRect(px, py, s + 4, s + 4); } else g.fillRect(px, py, s, k === 'petal' || k === 'leaf' ? s / 2 + 4 : s); continue; }
    g.save(); g.translate(x, y); g.rotate(rot); g.beginPath();
    if (k === 'petal') { g.ellipse(0, 0, r * 1.5, r * 0.8, 0, 0, 6.29); g.fill(); }
    else if (k === 'leaf') { g.moveTo(-r * 1.8, 0); g.quadraticCurveTo(0, -r * 1.3, r * 1.8, 0); g.quadraticCurveTo(0, r * 1.3, -r * 1.8, 0); g.fill(); }
    else if (k === 'bubble') { g.strokeStyle = color; g.lineWidth = 2.5; g.arc(0, 0, r * 1.2, 0, 6.29); g.stroke(); }
    else if (k === 'star') { for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4, q = j % 2 ? r * 0.35 : r * 1.4; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); }
    else { g.arc(0, 0, r, 0, 6.29); g.fill(); }
    g.restore();
  }
  g.globalAlpha = 1;
}
function confetti(g, x0, y0, x1, y1, n, seed, cols = TH.confetti) {
  rnd(seed); for (let i = 0; i < n; i++) { g.save(); g.translate(x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0)); g.rotate(rnd() * 6.28); g.fillStyle = cols[rnd() * cols.length | 0]; const k = rnd() * 3 | 0, s = 9 + rnd() * 9; g.beginPath(); if (k === 0) g.rect(-s, -s * 0.35, s * 2, s * 0.7); else if (k === 1) g.arc(0, 0, s * 0.6, 0, 6.29); else { g.moveTo(-s, s * 0.7); g.lineTo(s, s * 0.7); g.lineTo(0, -s); } g.fill(); g.restore(); }
}
function sunburst(g, w, h, cx, cy, c1, c2, n = 22) { g.fillStyle = c1; g.fillRect(0, 0, w, h); g.fillStyle = c2; for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n, b = a + Math.PI / n; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 3000, cy + Math.sin(a) * 3000); g.lineTo(cx + Math.cos(b) * 3000, cy + Math.sin(b) * 3000); g.fill(); } }
// 主题图案（贴纸、封面烫金、桌上的剪纸都用它）：返回 [[形状, 颜色], …]，第一块是主色。s 是直径
export const MOTIFS = ['flake', 'holly', 'blossom', 'leaf', 'shell', 'plane', 'tree', 'ticket', 'sun', 'spark'];
export function motifParts(kind, s, color) {
  const P = new Path2D(), out = [[P, color]], poly = (Q, pts) => { pts.forEach(([a, b], i) => Q[i ? 'lineTo' : 'moveTo'](a * s, b * s)); Q.closePath(); };
  if (kind === 'holly') { // 两片冬青叶 + 三颗红果
    for (const sx of [-1, 1]) { const pts = []; for (let i = 0; i <= 6; i++) { const t = i / 6, ax = sx * (0.06 + t * 0.44), ay = 0.1 - t * 0.32; pts.push([ax, ay - (i % 2 ? 0.12 : 0.2) * Math.sin(t * Math.PI) - 0.03]); } for (let i = 6; i >= 0; i--) { const t = i / 6, ax = sx * (0.06 + t * 0.44), ay = 0.1 - t * 0.32; pts.push([ax, ay + (i % 2 ? 0.12 : 0.19) * Math.sin(t * Math.PI) + 0.03]); } poly(P, pts); }
    const Bq = new Path2D(); for (const [a, b] of [[-0.08, 0.14], [0.09, 0.15], [0, 0.29]]) { Bq.moveTo(a * s + 0.1 * s, b * s); Bq.arc(a * s, b * s, 0.1 * s, 0, 6.29); } out.push([Bq, '#d8402e']);
  } else if (kind === 'blossom') { // 五瓣花 + 黄花心
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; P.moveTo(Math.cos(a) * 0.27 * s + 0.2 * s, Math.sin(a) * 0.27 * s); P.ellipse(Math.cos(a) * 0.27 * s, Math.sin(a) * 0.27 * s, 0.2 * s, 0.2 * s, 0, 0, 6.29); }
    const C = new Path2D(); C.arc(0, 0, 0.13 * s, 0, 6.29); out.push([C, '#ffd36a']);
  } else if (kind === 'leaf') { // 枫叶
    const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.2 : [0.5, 0.42, 0.34, 0.34, 0.42][i / 2]; pts.push([Math.cos(a) * r, Math.sin(a) * r - 0.04]); } poly(P, pts);
    P.rect(-0.025 * s, 0.1 * s, 0.05 * s, 0.38 * s);
  } else if (kind === 'shell') { // 海星
    for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.22 : 0.5; P[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * s, Math.sin(a) * r * s); } P.closePath();
    const D = new Path2D(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; for (const r of [0.18, 0.3]) { D.moveTo(Math.cos(a) * r * s + 0.035 * s, Math.sin(a) * r * s); D.arc(Math.cos(a) * r * s, Math.sin(a) * r * s, 0.035 * s, 0, 6.29); } } out.push([D, 'rgba(255,255,255,0.75)']);
  } else if (kind === 'plane') { // 纸飞机：亮的一面 + 暗的一面
    poly(P, [[-0.5, 0.06], [0.5, -0.3], [-0.06, 0.32]]); const Q = new Path2D(); poly(Q, [[0.5, -0.3], [-0.06, 0.32], [-0.14, 0.16]]); out.push([Q, 'rgba(0,0,0,0.22)']);
  } else if (kind === 'tree') { // 圣诞树 + 星星
    poly(P, [[0, -0.42], [0.22, -0.12], [0.12, -0.12], [0.34, 0.2], [-0.34, 0.2], [-0.12, -0.12], [-0.22, -0.12]]); const T = new Path2D(); T.rect(-0.06 * s, 0.2 * s, 0.12 * s, 0.14 * s); out.push([T, '#8a5a3a']);
    const S = new Path2D(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.04 : 0.1; S[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * s, (Math.sin(a) * r - 0.44) * s); } S.closePath(); out.push([S, '#ffd36a']);
  } else if (kind === 'ticket') { // 车票：两边各一个半圆缺口，中间一道撕线
    P.moveTo(-0.5 * s, -0.24 * s); P.lineTo(0.5 * s, -0.24 * s); P.lineTo(0.5 * s, -0.08 * s); P.arc(0.5 * s, 0, 0.08 * s, -Math.PI / 2, Math.PI / 2, true); P.lineTo(0.5 * s, 0.24 * s); P.lineTo(-0.5 * s, 0.24 * s); P.lineTo(-0.5 * s, 0.08 * s); P.arc(-0.5 * s, 0, 0.08 * s, Math.PI / 2, -Math.PI / 2, true); P.closePath();
    const L = new Path2D(); for (let y = -0.2; y < 0.2; y += 0.08) L.rect(0.18 * s, y * s, 0.025 * s, 0.045 * s); L.rect(-0.38 * s, -0.12 * s, 0.4 * s, 0.05 * s); L.rect(-0.38 * s, 0.0, 0.28 * s, 0.05 * s); out.push([L, 'rgba(255,255,255,0.8)']);
  } else if (kind === 'sun') { // 太阳
    P.arc(0, 0, 0.26 * s, 0, 6.29); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; P.moveTo(Math.cos(a - 0.14) * 0.32 * s, Math.sin(a - 0.14) * 0.32 * s); P.lineTo(Math.cos(a) * 0.5 * s, Math.sin(a) * 0.5 * s); P.lineTo(Math.cos(a + 0.14) * 0.32 * s, Math.sin(a + 0.14) * 0.32 * s); P.closePath(); }
  } else if (kind === 'spark') { // 八角金星
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, r = (i % 2 ? 0.16 : 0.46) * s; P[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } P.closePath();
  } else return null;
  return out;
}
// 贴纸：白边 + 影子 + 一种颜色
function sticker(g, kind, x, y, s, rot = 0, color = '#ffd36a') {
  const parts = motifParts(kind, s, color);
  if (parts) { const all = new Path2D(); parts.forEach(([q]) => all.addPath(q)); g.save(); g.translate(x, y); g.rotate(rot); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = g.fillStyle = '#fffdf8'; g.shadowColor = 'rgba(50,30,20,0.35)'; g.shadowBlur = 9; g.shadowOffsetY = 4; g.lineWidth = s * 0.16; g.stroke(all); g.fill(all); g.shadowColor = 'transparent'; for (const [q, c] of parts) { g.fillStyle = c; g.fill(q); } g.restore(); return; }
  const P = new Path2D();
  if (kind === 'star') { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.25 : 0.5; P[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * s, Math.sin(a) * r * s); } P.closePath(); }
  else if (kind === 'heart') { P.moveTo(0, s * 0.42); P.bezierCurveTo(-s * 0.7, -s * 0.05, -s * 0.34, -s * 0.6, 0, -s * 0.2); P.bezierCurveTo(s * 0.34, -s * 0.6, s * 0.7, -s * 0.05, 0, s * 0.42); }
  else if (kind === 'bone') { P.rect(-s * 0.3, -s * 0.1, s * 0.6, s * 0.2); for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) { P.moveTo(a * s * 0.32 + s * 0.14, b * s * 0.11); P.arc(a * s * 0.32, b * s * 0.11, s * 0.14, 0, 6.29); } }
  else if (kind === 'paw') { P.ellipse(0, s * 0.14, s * 0.25, s * 0.21, 0, 0, 6.29); for (const [a, b] of [[-0.33, -0.06], [-0.13, -0.27], [0.13, -0.27], [0.33, -0.06]]) { P.moveTo(a * s + s * 0.1, b * s); P.ellipse(a * s, b * s, s * 0.1, s * 0.13, 0, 0, 6.29); } }
  else if (kind === 'flake') { for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, at = (r, q) => [Math.cos(a) * r * s - Math.sin(a) * q * s, Math.sin(a) * r * s + Math.cos(a) * q * s]; P.moveTo(0, 0); P.lineTo(...at(0.48, 0)); P.moveTo(...at(0.26, 0)); P.lineTo(...at(0.4, 0.13)); P.moveTo(...at(0.26, 0)); P.lineTo(...at(0.4, -0.13)); } }
  g.save(); g.translate(x, y); g.rotate(rot); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = g.fillStyle = '#fffdf8'; const line = kind === 'flake';
  g.shadowColor = 'rgba(50,30,20,0.35)'; g.shadowBlur = 9; g.shadowOffsetY = 4; g.lineWidth = s * (line ? 0.26 : 0.2); g.stroke(P); g.shadowColor = 'transparent'; if (!line) g.fill(P);
  if (line) { g.strokeStyle = color; g.lineWidth = s * 0.075; g.stroke(P); } else { g.fillStyle = color; g.fill(P); }
  g.restore();
}
// 像素雪地：和屏幕里那幅像素画是一套
function pixelSnow(g, w, h, y0, seed, color, off = 0) { rnd(seed); const u = 32; g.fillStyle = color; for (let x = 0; x < w; x += u) g.fillRect(x, y0 + Math.round((Math.sin((x + off) / 150) * 1.6 + Math.sin((x + off) / 61) * 0.8)) * u, u + 1, h); }
function pixelTree(g, x, y, u) {
  const R = (c, a, b, d, e) => { g.fillStyle = c; g.fillRect(x + a * u, y - b * u, d * u, e * u); }, [c1, c2, c3] = TP.screen.tree;
  R('#6b4a35', -0.5, 1, 1, 1);
  if (TH.fall === 'snow') { R(c1, -2.5, 2, 5, 1); R(c1, -2, 3, 4, 1); R(c2, -1.5, 4, 3, 1); R(c2, -1, 5, 2, 1); R(c3, -0.5, 6, 1, 1); R(c3, -2.5, 2, 1, 0.5); R(c3, 0.5, 4, 1, 0.5); R(c3, -0.5, 3, 1, 0.5); return; }
  // 不下雪的主题：圆的树冠，亮的一面朝左上
  R('#6b4a35', -0.5, 2, 1, 1); R(c1, -1.5, 3, 3, 1); R(c1, -2.5, 4, 5, 1); R(c1, -2.5, 5, 5, 1); R(c2, -2, 6, 4, 1); R(c2, -1, 7, 2, 1); R(c3, -1.5, 6, 1, 1); R(c3, -2, 5, 1, 1);
}

// ---------------------------------------------------------------- 漫画、发布会、邮票
// 网点：f(x, y) 给 0~1，点的大小
function halftone(g, w, h, color, f, step = 30) { g.fillStyle = color; for (let j = 0, y = 0; y < h + step; j++, y += step * 0.5) for (let x = j % 2 ? step / 2 : 0; x < w + step; x += step) { const k = Math.max(0, Math.min(1, f(x, y))); if (k > 0.02) { g.beginPath(); g.arc(x, y, step * 0.42 * Math.sqrt(k), 0, 6.29); g.fill(); } } }
// 漫画字：黑影、粗描边、填色
function comic(g, t, x, y, size, rot, color) {
  g.save(); g.translate(x, y); g.rotate(rot); g.font = `900 ${size}px ${FONT.sans}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = size * 0.16; g.strokeStyle = g.fillStyle = INK; g.strokeText(t, size * 0.06, size * 0.08); g.fillText(t, size * 0.06, size * 0.08); g.strokeText(t, 0, 0);
  g.fillStyle = color; g.fillText(t, 0, 0); g.restore();
}
// 彩虹拱门：圆心在书脊上，左右两页各半边；cy 以下是台子
const RAINBOW = TP.launch.rainbow;
function rainbow(g, cx, cy, w, h) {
  const R = 850, bw = 76;
  RAINBOW.forEach((c, i) => { g.save(); g.shadowColor = 'rgba(30,20,30,0.28)'; g.shadowBlur = 12; g.shadowOffsetY = 4; g.fillStyle = c; g.beginPath(); g.arc(cx, cy, R - i * bw, 0, 6.2832); g.fill(); g.restore(); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R - i * bw - 1.5, 0, 6.2832); g.stroke(); });
  g.save(); g.shadowColor = 'rgba(30,20,30,0.28)'; g.shadowBlur = 12; g.fillStyle = TP.launch.paper; g.beginPath(); g.arc(cx, cy, R - 6 * bw, 0, 6.2832); g.fill(); g.restore(); grain(g, w, h, 0.06);
  torn(g, band(w, [cy + 6, cy - 4, cy + 8, cy - 2, cy + 6], h + 60), '#1d1d1f', { seed: 31, amp: 5, lip: 6 });
}
// 邮票：四边打孔
function stampCard(g, x, y, w, h) {
  const c = cv(w + 60, h + 60), q = c.getContext('2d'), r = 15, st = 43; q.translate(30, 30); q.fillStyle = '#fffaf0'; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'destination-out';
  const nx = Math.round(w / st), ny = Math.round(h / st); for (let i = 0; i <= nx; i++) for (const yy of [0, h]) { q.beginPath(); q.arc(i * w / nx, yy, r, 0, 6.29); q.fill(); } for (let j = 0; j <= ny; j++) for (const xx of [0, w]) { q.beginPath(); q.arc(xx, j * h / ny, r, 0, 6.29); q.fill(); }
  q.globalCompositeOperation = 'source-atop'; grain(q, w, h, 0.08); q.strokeStyle = 'rgba(216,64,46,0.55)'; q.lineWidth = 3; q.strokeRect(34, 34, w - 68, h - 68);
  g.save(); g.shadowColor = 'rgba(70,30,40,0.32)'; g.shadowBlur = 18; g.shadowOffsetY = 6; g.drawImage(c, x - 30, y - 30); g.restore();
}
// 邮戳上的月份：日历圈的是哪个月就是哪个月
const MON3 = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const MON = Math.min(12, Math.max(1, +(/(\d{1,2})-\d{1,2}$/.exec(PG.intro.phone?.date || '') || [])[1] || 12));
function postmark(g, x, y, r, rot) {
  g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = 0.5; g.strokeStyle = g.fillStyle = '#3b5a78'; g.lineWidth = 4;
  for (const k of [1, 0.72]) { g.beginPath(); g.arc(0, 0, r * k, 0, 6.29); g.stroke(); }
  txt(g, String(YEAR), 0, -4, { size: r * 0.34, weight: 700, color: '#3b5a78', align: 'center' }); txt(g, EN ? MON3[MON - 1] : MON + ' 月', 0, r * 0.32, { size: r * 0.26, weight: 600, color: '#3b5a78', align: 'center' });
  for (let i = 0; i < 4; i++) { g.beginPath(); for (let k = 0; k <= 30; k++) { const xx = -r * 2.5 + k * r * 1.5 / 30, yy = -r * 0.5 + i * r * 0.32 + Math.sin(k * 0.7) * 7; g[k ? 'lineTo' : 'moveTo'](xx, yy); } g.stroke(); }
  g.restore();
}
// 能揭下来的贴纸。face、x、y、s 都是在那一面上的像素；fall：翻到这页时从上面掉下来
export const LOOSE = [
  { face: 1, kind: 'star', x: 800, y: 190, s: 130, rot: 0.2, color: '#ffd36a' },
  { face: 1, kind: 'heart', x: 900, y: 262, s: 84, rot: -0.2, color: '#d8402e' },
  { face: 1, kind: 'flake', x: 160, y: 1190, s: 150, rot: 0.2, color: '#6fa8d8' },
  { face: 2, kind: 'star', x: 900, y: 640, s: 110, rot: -0.2, color: '#ffd36a' },
  { face: 2, kind: 'heart', x: 480, y: 1000, s: 80, rot: 0.2, color: '#d8402e' },
  { face: 2, kind: 'flake', x: 420, y: 1240, s: 150, rot: 0.1, color: '#6fa8d8' },
  { face: 2, kind: 'star', x: 250, y: 1260, s: 80, rot: 0.4, color: '#9fc8ee' },
  { face: 7, kind: 'heart', x: 850, y: 820, s: 130, rot: -0.35, color: '#d8402e' },
  { face: 7, kind: 'star', x: 820, y: 590, s: 120, rot: 0.2, color: '#ffd36a' },
  { face: 7, kind: 'flake', x: 880, y: 360, s: 120, rot: 0.2, color: '#6fa8d8' },
  { face: 8, kind: 'flake', x: 380, y: 210, s: 140, rot: 0.2, color: '#6fa8d8' },
  { face: 8, kind: 'flake', x: 860, y: 330, s: 110, rot: -0.3, color: '#6fa8d8' },
  { face: 8, kind: 'flake', x: 640, y: 120, s: 84, rot: 0.5, color: '#6fa8d8' },
  { face: 11, kind: 'star', x: 800, y: 420, s: 150, rot: 0.15, color: '#ffffff' },
  { face: 11, kind: 'star', x: 900, y: 620, s: 84, rot: -0.3, color: '#d8402e' },
  { face: 11, kind: 'star', x: 190, y: 1080, s: 120, rot: -0.2, color: '#9fc8ee' },
  { face: 11, kind: 'heart', x: 800, y: 1090, s: 120, rot: -0.15, color: '#d8402e' },
  { face: 13, kind: 'star', x: 880, y: 850, s: 130, rot: 0.2, color: '#ffd36a' },
  { face: 13, kind: 'heart', x: 860, y: 1090, s: 96, rot: -0.2, color: '#d8402e' },
  { face: 13, kind: 'flake', x: 900, y: 1290, s: 120, rot: 0.1, color: '#6fa8d8' },
  { face: 14, kind: 'heart', x: 850, y: 200, s: 150, rot: 0.15, color: '#d8402e' },
  { face: 14, kind: 'star', x: 880, y: 1180, s: 130, rot: 0.2, color: '#ffd36a' },
  { face: 3, kind: 'pxheart', x: 900, y: 1000, s: 120, rot: 0.15 }, { face: 4, kind: 'pxheart', x: 180, y: 760, s: 100, rot: -0.2 },
  { face: 6, kind: 'ha', x: 640, y: 1270, s: 130, rot: 0.2, color: '#d8402e' }, { face: 5, kind: 'ha', x: 880, y: 1260, s: 130, rot: -0.2, color: '#ffffff' },
  ...['pxheart', 'ha#ffdf5a', 'heart#f2b8c6', 'drop', 'candle', 'star#ffd36a', 'heart#f4a37a', 'ha#d8402e', 'flake#6fa8d8', 'drop', 'pxheart', 'candle', 'ha#ffffff', 'heart#d8402e', 'star#f4a37a', 'star#9fc8ee', 'ha#f2b8c6', 'flake#6fa8d8'].map((t, i) => {
    const [kind, c] = t.split('#'), face = i % 2 ? 14 : 13; return { face, kind, color: c && '#' + c, x: 110 + ((i * 383) % 800), y: 380 + (i * 137) % 420, s: 136 + (i * 29) % 30, rot: (i * 1.7) % 2 - 1, fall: 0.5 + ((i * 7) % 20) * 0.11 };
  }),
];
// 给装饰类贴纸编槽位号：切到节日贴纸包或用户上传贴纸时，这些位置自动换成对应贴纸图，依然支持揭起和重力滑落
{ let slot = 0; for (const o of LOOSE) if (o.kind === 'star' || o.kind === 'heart' || o.kind === 'flake') o.slot = slot++; }
// 生日页的字占的位置（世界坐标 x0, z0, x1, z1）：落下来的贴纸围在字的四周
export const TEXT_BOX = { [SP.finale]: CV === 5 ? [[-17.4, 1.3, -1.6, 9.0], [1.1, 5.4, 13.6, 9.3]] : [[-17.4, 1.3, -6.2, 9.5], [1.1, 5.4, 10.0, 9.3]] };
export function makeStickerCanvas(im, key) {
  const S = 240;
  const draw = (g) => {
    const A = cv(S, S), a = A.getContext('2d'), pad = 26, max = S - pad * 2;
    const nw = im.naturalWidth || im.width || max, nh = im.naturalHeight || im.height || max;
    const sc = Math.min(max / nw, max / nh);
    const dw = nw * sc, dh = nh * sc;
    a.drawImage(im, (S - dw) / 2, (S - dh) / 2, dw, dh);
    g.save(); g.shadowColor = 'rgba(50,30,20,0.34)'; g.shadowBlur = 10; g.shadowOffsetY = 4; g.drawImage(silhouette(A, 9, '#fffdf8'), 0, 0); g.restore(); g.drawImage(A, 0, 0);
  };
  if (key) return art(key, S, S, draw);
  const c = cv(S, S); draw(c.getContext('2d')); return c;
}
// 页面上的贴纸是哪一种：默认是镭射的；?stickers=classic 或 stickerPack: 'classic' 换回纯色印刷
export const LASER_ON = !['classic', 'none'].includes(QS.get('stickers') ?? B.stickerPack);
export function looseArt(o, stickers = []) {
  if (o.slot != null && stickers && stickers.length) {
    const idx = o.slot % stickers.length, im = stickers[idx];
    return makeStickerCanvas(im, 'loose:img:' + idx);
  }
  if (o.kind === 'flake' && TH.motif !== 'flake') o = { ...o, kind: TH.motif, color: TH.motifColor }; // 雪花贴纸跟着主题换图案
  const S = 240; return art('loose:' + o.kind + (o.color || ''), S, S, (g) => {
    const c = S / 2;
    if (['star', 'heart', 'bone', 'paw', 'flake', ...MOTIFS].includes(o.kind)) return sticker(g, o.kind, c, c, S * 0.66, 0, o.color);
    const A = cv(S, S), a = A.getContext('2d'); a.translate(c, c);
    if (o.kind === 'ha') { a.beginPath(); for (let i = 0; i < 24; i++) { const r = S * (i % 2 ? 0.3 : 0.39), t = i * Math.PI / 12; a[i ? 'lineTo' : 'moveTo'](Math.cos(t) * r, Math.sin(t) * r); } a.closePath(); a.fillStyle = o.color; a.fill(); a.lineWidth = 6; a.lineJoin = 'round'; a.strokeStyle = INK; a.stroke(); txt(a, HA, 0, S * 0.125, { size: S * (EN ? 0.24 : 0.35), weight: 900, color: o.color === '#d8402e' ? '#ffffff' : INK, align: 'center' }); }
    else if (o.kind === 'pxheart') { const u = S * 0.085; ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'].forEach((r, j) => [...r].forEach((k, i) => { if (k === '#') { a.fillStyle = j < 2 && i < 3 ? '#ff8f9f' : '#e8455c'; a.fillRect((i - 3.5) * u, (j - 3) * u, u + 0.6, u + 0.6); } })); }
    else if (o.kind === 'candle') { a.fillStyle = '#f7a6b8'; a.fillRect(-S * 0.09, -S * 0.12, S * 0.18, S * 0.46); a.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) { a.beginPath(); a.moveTo(-S * 0.09, S * (-0.04 + i * 0.12)); a.lineTo(S * 0.09, S * (-0.12 + i * 0.12)); a.lineTo(S * 0.09, S * (-0.07 + i * 0.12)); a.lineTo(-S * 0.09, S * (0.01 + i * 0.12)); a.fill(); } a.fillStyle = '#ffb02e'; a.beginPath(); a.moveTo(0, -S * 0.37); a.quadraticCurveTo(S * 0.14, -S * 0.2, 0, -S * 0.11); a.quadraticCurveTo(-S * 0.14, -S * 0.2, 0, -S * 0.37); a.fill(); a.fillStyle = '#fff0a8'; a.beginPath(); a.ellipse(0, -S * 0.18, S * 0.028, S * 0.05, 0, 0, 6.29); a.fill(); }
    else if (o.kind === 'drop') { const r = S * 0.27, gr = a.createLinearGradient(0, -r, 0, r); gr.addColorStop(0, '#d7f1ff'); gr.addColorStop(1, '#5fb4f2'); a.fillStyle = gr; a.beginPath(); a.moveTo(0, -r * 1.5); a.bezierCurveTo(r * 0.5, -r * 0.7, r, -r * 0.2, r, r * 0.25); a.arc(0, r * 0.25, r, 0, Math.PI); a.bezierCurveTo(-r, -r * 0.2, -r * 0.5, -r * 0.7, 0, -r * 1.5); a.fill(); a.fillStyle = 'rgba(255,255,255,0.9)'; a.beginPath(); a.ellipse(-r * 0.42, r * 0.1, r * 0.14, r * 0.32, 0.35, 0, 6.29); a.fill(); }
    g.save(); g.shadowColor = 'rgba(50,30,20,0.35)'; g.shadowBlur = 9; g.shadowOffsetY = 4; g.drawImage(silhouette(A, 8, '#fffdf8'), 0, 0); g.restore(); g.drawImage(A, 0, 0);
  });
}
// 笑点的脸：m = 0 抿嘴笑，1 张嘴笑
function drawLaugh(g, w, h, m) {
  const c = w / 2, R = w * 0.46, gr = g.createRadialGradient(c - R * 0.3, c - R * 0.4, R * 0.2, c, c, R * 1.1); gr.addColorStop(0, '#ffe87a'); gr.addColorStop(1, '#ffc62e');
  g.fillStyle = gr; g.beginPath(); g.arc(c, c, R, 0, 6.29); g.fill(); g.lineWidth = w * 0.022; g.strokeStyle = INK; g.stroke();
  g.save(); g.beginPath(); g.arc(c, c, R - w * 0.011, 0, 6.29); g.clip(); halftone(g, w, h, 'rgba(242,110,50,0.3)', (x, y) => (Math.hypot(x - c + R * 0.25, y - c + R * 0.35) - R * 0.95) / (R * 0.7), w * 0.045); g.restore();
  g.fillStyle = 'rgba(245,120,110,0.65)'; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(c + k * R * 0.66, c + R * 0.14, R * 0.17, R * 0.12, 0, 0, 6.29); g.fill(); }
  g.lineCap = g.lineJoin = 'round'; g.lineWidth = w * 0.032; g.strokeStyle = INK;
  for (const k of [-1, 1]) { const x = c + k * R * 0.4, y = c - R * 0.2; g.beginPath(); if (m) { g.moveTo(x - R * 0.17, y - R * 0.13); g.lineTo(x + R * 0.17 * k * k, y); g.lineTo(x - R * 0.17, y + R * 0.13); if (k > 0) { g.beginPath(); g.moveTo(x + R * 0.17, y - R * 0.13); g.lineTo(x - R * 0.17, y); g.lineTo(x + R * 0.17, y + R * 0.13); } } else { g.moveTo(x - R * 0.17, y + R * 0.08); g.quadraticCurveTo(x, y - R * 0.2, x + R * 0.17, y + R * 0.08); } g.stroke(); }
  if (m) {
    const mouth = new Path2D(); mouth.moveTo(c - R * 0.52, c + R * 0.14); mouth.lineTo(c + R * 0.52, c + R * 0.14); mouth.bezierCurveTo(c + R * 0.5, c + R * 0.95, c - R * 0.5, c + R * 0.95, c - R * 0.52, c + R * 0.14); mouth.closePath(); g.fillStyle = '#7a1f2b'; g.fill(mouth); g.save(); g.clip(mouth);
    g.fillStyle = '#ffffff'; g.fillRect(c - R * 0.5, c + R * 0.1, R, R * 0.17); g.fillStyle = '#f2707f'; g.beginPath(); g.ellipse(c, c + R * 0.74, R * 0.3, R * 0.22, 0, 0, 6.29); g.fill(); g.restore(); g.stroke(mouth);
    g.fillStyle = '#6fc3f2'; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(c + k * R * 0.6, c - R * 0.2); g.quadraticCurveTo(c + k * R * 0.92, c + R * 0.02, c + k * R * 0.72, c + R * 0.1); g.quadraticCurveTo(c + k * R * 0.56, c + R * 0.06, c + k * R * 0.6, c - R * 0.2); g.fill(); }
  } else { g.beginPath(); g.moveTo(c - R * 0.4, c + R * 0.28); g.quadraticCurveTo(c, c + R * 0.62, c + R * 0.4, c + R * 0.28); g.stroke(); }
}
export const KEYNOTE = { w: 13.2, h: 7.9, sx: 12.4, sy: 12.4 * 9 / 16 };
function drawKeynote(g, w, h) { g.fillStyle = '#1d1d1f'; rr(g, 0, 0, w, h, w * 0.02); g.fill(); }

// ---------------------------------------------------------------- 16 个面（8 张，每张正反面）
// 面序号：2i = 第 i 张的正面（在右边时朝上），2i+1 = 反面（翻到左边后朝上）
// 封面上哪里是烫金：和封面同时画出来的一张遮罩，main.js 用它给金色的地方加上金属反光
let coverFoil = null;
export function coverMask(img) { if (CV) { faceArt(0, img); return coverFoil; } return art('face0:m', COVER_PX[0], COVER_PX[1], (g, w, h) => { if (!coverFoil) FACE[0](cv(w, h).getContext('2d'), w, h, img); g.drawImage(coverFoil, 0, 0); }); }
export function faceArt(f, img) {
  const [pw, ph] = PAGE_PX, [cw, ch] = COVER_PX;
  if (CV && f === 0) return ART.face0 || designed(img);
  const isCover = f === 0 || f === 1 || f === 2 * NLEAF - 2 || f === 2 * NLEAF - 1;
  const [w, h] = isCover ? [cw, ch] : [pw, ph];
  return art('face' + f, w, h, (g) => FACE[f](g, w, h, img));
}
// 设计过的封面：1.5 倍精度。foil(_, 画)：画两遍，一遍进遮罩，一遍是压进纸里的金色
function designed(img) {
  return art('face0', COVER_PX[0] * SC, COVER_PX[1] * SC, (g) => {
    coverFoil = cv(COVER_PX[0] * SC, COVER_PX[1] * SC); const mk = coverFoil.getContext('2d'); mk.fillStyle = '#000'; mk.fillRect(0, 0, coverFoil.width, coverFoil.height); for (const q of [g, mk]) q.scale(SC, SC);
    if (CV === 4) return paintTome(g, mk); if (CV === 5) return paintWindow(g, mk, img);
    const [w, h] = COVER_PX, G = g.createLinearGradient(0, 0, w, h * 0.9); [[0, '#b98a3c'], [0.25, '#ecd08a'], [0.4, '#fbe9b8'], [0.55, '#d9b35c'], [0.75, '#c39443'], [1, '#e6c67c']].forEach(([t, c]) => G.addColorStop(t, c));
    const foil = (_, run) => { for (const [q, c, dy] of [[mk, '#ff0000', 0], [g, rgba(TH.cover.dark, 0.45), 1.6], [g, 'rgba(255,248,225,0.22)', -1], [g, G, 0]]) { q.save(); q.translate(0, dy); q.fillStyle = q.strokeStyle = c; run(q); q.restore(); } };
    foil.cut = (run, c) => { for (const [q, col] of [[mk, '#000'], [g, c]]) { q.save(); q.fillStyle = q.strokeStyle = col; run(q); q.restore(); } };
    paintCover(CV, g, img, foil, () => cloth(g, w, h));
  });
}
const FACE = [
  // 0 封面：布面精装，烫金。双线框和四角小花，手写英文，中间圆窗里是角色或合照，下面烫名字，最下面一只烫金的像素 Clawd
  (g, w, h, img) => {
    cloth(g, w, h);
    const G = g.createLinearGradient(0, 0, w, h * 0.9);
    [[0, '#b07d2c'], [0.2, '#e8c672'], [0.36, '#fff1c2'], [0.5, '#d6a94c'], [0.66, '#b98630'], [0.82, '#f0d48a'], [1, '#c4923a']].forEach(([t, c]) => G.addColorStop(t, c));
    // 烫金是压进布里的：下面一道深的、上面一道浅的，再上金
    coverFoil = cv(w, h); const page = g, mk = coverFoil.getContext('2d'); mk.fillStyle = '#000'; mk.fillRect(0, 0, w, h);
    const foil = (draw) => { g = mk; draw('#ff0000'); g = page; g.save(); g.translate(0, 3); draw(rgba(TH.cover.dark, 0.4)); g.restore(); g.save(); g.translate(0, -1.5); draw('rgba(255,240,245,0.3)'); g.restore(); draw(G); };
    const spark = (x, y, r) => foil((c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, rr2 = i % 2 ? r * 0.28 : r; g.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } g.closePath(); g.fill(); });
    foil((c) => { g.strokeStyle = c; g.lineWidth = 5; g.strokeRect(56, 56, w - 112, h - 112); g.lineWidth = 2; g.strokeRect(76, 76, w - 152, h - 152); });
    const corner = (x, y, sx, sy) => foil((c) => { g.save(); g.translate(x, y); g.scale(sx, sy); g.fillStyle = c; g.strokeStyle = c; g.beginPath(); g.moveTo(0, -15); g.lineTo(10, 0); g.lineTo(0, 15); g.lineTo(-10, 0); g.closePath(); g.fill(); g.lineWidth = 2.5; g.beginPath(); g.moveTo(18, 0); g.lineTo(58, 0); g.moveTo(0, 22); g.lineTo(0, 62); g.stroke(); g.restore(); });
    corner(110, 110, 1, 1); corner(w - 110, 110, -1, 1); corner(110, h - 110, 1, -1); corner(w - 110, h - 110, -1, -1);
    const SCRIPT = '"Snell Roundhand", "Apple Chancery", "Savoye LET", cursive';
    const sSize = fitSize(B.cover.script, SCRIPT, 700, 106, w - 250); foil((c) => txt(g, B.cover.script, w / 2, 290, { size: sSize, font: SCRIPT, weight: 700, color: c, align: 'center' }));
    foil((c) => { g.strokeStyle = c; g.lineWidth = 2.5; g.beginPath(); g.moveTo(w / 2 - 170, 362); g.lineTo(w / 2 - 34, 362); g.moveTo(w / 2 + 34, 362); g.lineTo(w / 2 + 170, 362); g.stroke(); });
    spark(w / 2, 362, 16);
    // 圆窗：像精装书封面上挖了一个洞，透出里面贴的照片
    const cx = w / 2, cy = 702, R = 248;
    g.save(); g.beginPath(); g.arc(cx, cy + 4, R + 14, 0, 7); g.fillStyle = rgba(TH.cover.dark, 0.2); g.fill(); g.restore();
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip();
    const sky = g.createLinearGradient(0, cy - R, 0, cy + R); sky.addColorStop(0, TH.cover.sky[0]); sky.addColorStop(1, TH.cover.sky[1]); g.fillStyle = sky; g.fillRect(cx - R, cy - R, R * 2, R * 2);
    rnd(77); g.fillStyle = TH.cover.dots; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(cx - R + rnd() * R * 2, cy - R + rnd() * R * 1.3, 2 + rnd() * 4, 0, 7); g.fill(); }
    g.fillStyle = TH.cover.ground; g.beginPath(); g.ellipse(cx, cy + R * 0.95, R * 1.2, R * 0.34, 0, 0, 7); g.fill();
    if (B.cover.window === 'photo' && img.photo) { const p = img.photo, k = Math.max(R * 2 / p.width, R * 2 / p.height); g.drawImage(p, cx - p.width * k / 2, cy - p.height * k / 2, p.width * k, p.height * k); }
    else coverCast(g, img, [].concat(B.cover.window || []), cx, cy, R);
    g.lineWidth = 26; g.strokeStyle = rgba(TH.cover.dark, 0.26); g.filter = 'blur(8px)'; g.beginPath(); g.arc(cx, cy - 6, R + 8, 0, 7); g.stroke(); g.filter = 'none'; // 洞的边缘有厚度，上沿投一点影子
    g.restore();
    foil((c) => { g.strokeStyle = c; g.lineWidth = 8; g.beginPath(); g.arc(cx, cy, R + 4, 0, 7); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, R + 22, 0, 7); g.stroke(); });
    // 圆窗四周的小图案：默认四角星，主题可以换成冬青、花、叶子、纸飞机……也是烫金的
    const mo = TH.cover.motif, mark = mo === 'spark' ? spark : (x, y, r) => foil((c) => { for (const [q] of motifParts(mo, r * 5, c)) { g.save(); g.translate(x, y); g.fillStyle = c; g.fill(q); g.restore(); } });
    mark(cx - R - 70, cy - 150, 24); mark(cx + R + 62, cy - 70, 18); mark(cx + R + 44, cy + 170, 26); mark(cx - R - 50, cy + 140, 16);
    const nFont = /[\u4e00-\u9fff]/.test(B.cover.name) ? FONT.serif : FONT.serifEn, nSize = fitSize(B.cover.name, nFont, 600, nFont === FONT.serif ? 128 : 168, w - 260, nFont === FONT.serif ? '' : 'italic');
    foil((c) => txt(g, B.cover.name, w / 2, 1128, { size: nSize, font: nFont, style: nFont === FONT.serif ? '' : 'italic', weight: 600, color: c, align: 'center' }));
    foil((c) => txt(g, B.cover.vol, w / 2, 1196, { size: 28, font: FONT.serifEn, weight: 600, color: c, align: 'center', spacing: 9 }));
    // 烫金的像素 Clawd，眼睛是压下去的两个小坑
    const u = 6, v = 12, ox = w / 2 - 9 * u, oy = 1238, px = (cc, r, cw = 1, rh = 1) => g.fillRect(ox + cc * u, oy + r * v, cw * u, rh * v);
    foil((c) => { g.fillStyle = c; px(3, 0, 12, 4); px(1, 2, 2, 1); px(15, 2, 2, 1); [4, 6, 11, 13].forEach((k) => px(k, 4, 1, 1)); });
    g = mk; g.fillStyle = '#000'; px(5, 1, 1, 1); px(12, 1, 1, 1); g = page;
    g.fillStyle = TH.cover.eye; px(5, 1, 1, 1); px(12, 1, 1, 1);
  },
  // 1 封面里（目录）
  (g, w, h) => {
    endpaper(g, w, h, 'right', TP.intro.paper);
    g.save(); g.beginPath(); g.rect(24, 24, w - 48, h - 48); g.clip();
    torn(g, band(w, [330, 300, 322, 296, 314], -60), TP.intro.band, { seed: 1, deco: (q) => polka(q, w, 360, 'rgba(255,255,255,0.5)') });
    torn(g, band(w, [1130, 1104, 1122, 1096, 1118], h + 60), TP.intro.foot, { seed: 2, deco: (q) => checks(q, w, h, 1040) });
    g.restore();
    txt(g, EN ? 'Contents' : '目录', 108, 240, { size: EN ? 96 : 110, font: EN ? FONT.serifEn : FONT.serif, weight: 700, color: TP.intro.ink || INK });
    const rows = SPREADS.slice(2, 8).map((sp, i) => ['no.' + (i + 1), sp.title, 'p. ' + (3 + i * 2)]), cols = TABS.map((t) => t.color);
    rows.forEach(([n, t, p], i) => {
      const y = 424 + i * 104;
      g.fillStyle = cols[i]; g.beginPath(); g.arc(148, y - 16, 40, 0, 6.29); g.fill();
      txt(g, n, 148, y - 7, { size: 26, weight: 600, color: INK, align: 'center' });
      txt(g, t, 220, y, { size: 50, font: /[a-z]/i.test(t) ? FONT.serifEn : FONT.serif, weight: 700 });
      txt(g, p, 905, y, { size: 38, font: FONT.hand, color: '#6a6058', align: 'right' });
      g.strokeStyle = 'rgba(43,38,34,0.28)'; g.lineWidth = 2; g.setLineDash([3, 9]); g.beginPath(); g.moveTo(110, y + 36); g.lineTo(910, y + 36); g.stroke(); g.setLineDash([]);
    });
    txt(g, EN ? 'Turn right →' : '往右翻 →', EN ? 640 : 690, 1060, { size: EN ? 42 : 46, font: FONT.hand, color: RED, rot: -0.03 });
 tape(g, 250, 1080, 230, 62, -0.1, '#ffd36a', 8);
  },
  // 2 开头（右）
  (g, w, h) => {
    paper(g, w, h, 'left', TP.intro.paper);
    torn(g, band(w, [314, 400, 418, 400, 424], -60), TP.intro.band, { seed: 3, deco: (q) => polka(q, w, 460, 'rgba(255,255,255,0.5)') });
    torn(g, band(w, [1118, 1140, 1112, 1136, 1104], h + 60), TP.intro.foot, { seed: 4, deco: (q) => checks(q, w, h, 1040) });
    txt(g, PG.intro.title, 96, 220, { size: fitSize(PG.intro.title, FONT.serif, 700, 92, 515), font: FONT.serif, weight: 700, lh: 1.2, color: TP.intro.ink || INK });
    txt(g, PG.intro.lead, 100, 490, { size: 40, color: '#5c524a', lh: 1.6 });
    txt(g, PG.intro.how, 100, 660, { size: 44, font: FONT.hand, lh: 1.65 });
    sticky(g, 690, 1080, 250, 160, 0.06, PG.intro.note);
    tape(g, -30, 1060, 190, 66, 0.2, '#9fc8ee', 4);
  },
  // 3 第 1 章左：夜里的雪，像素画
  (g, w, h) => {
    paper(g, w, h, 'right', TP.screen.paper);
    torn(g, band(w, [372, 396, 376, 408, 400], -60), TP.screen.night, { seed: 5, deco: (q) => snowfall(q, w, 0, 420, 46, 31, '#ffffff', true, HEAD_BOX) });
    header(g, 'no.1', SPREADS[SP.screen].title, PG.screen.sub, ...PG.screen.count, { ink: '#fff6e4', soft: '#c4d4f5', red: '#ffd36a' });
    txt(g, PG.screen.big, 88, 580, { size: 88, font: FONT.serif, weight: 700, lh: 1.28 });
    txt(g, PG.screen.small, 92, 820, { size: 44, color: TP.screen.small });
    snowfall(g, w, 440, 1100, 24, 33, '#ffffff', true);
    txt(g, PG.screen.cta, 560, 940, { size: 52, font: FONT.hand, color: RED, rot: -0.04 });
    pixelTree(g, 160, 1132, 24); pixelTree(g, 330, 1162, 16); pixelSnow(g, w, h, 1110, 3, TP.screen.ground[0]); pixelSnow(g, w, h, 1216, 3, TP.screen.ground[1], 90);
    tape(g, w - 190, 372, 170, 54, 0.12, '#f2b8c6', 3);
  },
  // 4 第 1 章右
  (g, w, h) => {
    paper(g, w, h, 'left', TP.screen.paper);
    torn(g, band(w, [400, 520, 640, 690, 668], -60), TP.screen.night, { seed: 6, deco: (q) => snowfall(q, w, 0, 720, 70, 37, '#ffffff', true) });
    snowfall(g, w, 720, 1100, 16, 39, '#ffffff', true);
    pixelTree(g, 900, 1142, 22); pixelTree(g, 110, 1146, 18); pixelSnow(g, w, h, 1110, 3, TP.screen.ground[0], w); pixelSnow(g, w, h, 1216, 3, TP.screen.ground[1], w + 90);
    txt(g, 'no.1', 930, 1350, { size: 26, weight: 600, color: RED, align: 'right' });
  },
  // 5 笑点左：漫画
  (g, w, h) => {
    paper(g, w, h, 'right', TP.laugh.paper); halftone(g, w, h, 'rgba(255,255,255,0.75)', (x, y) => (y - 420) / 900);
    torn(g, band(w, [356, 380, 350, 378, 360], -60), TP.laugh.band, { seed: 21, deco: (q) => halftone(q, w, 400, 'rgba(242,120,60,0.35)', (x, y) => (x - 260) / 900) });
    header(g, 'no.2', SPREADS[SP.laugh].title, PG.laugh.sub, ...PG.laugh.count, { ink: TP.laugh.ink || INK, soft: TP.laugh.soft || '#6b5a1e', red: TP.laugh.red || '#c22f22' });
    [[HA, 190, 590, 190, -0.12, RED], [HA, 400, 560, 150, 0.1, '#ffffff'], [HA, 620, 620, 230, 0.05, '#ffdf5a'], [HA, 300, 830, 250, 0.08, '#ffffff'], [HA, 640, 870, 180, -0.1, RED]].forEach(([t, x, y, sz, r, c]) => comic(g, t, x, y, sz * HA_SIZE, r, c));
    txt(g, PG.laugh.cta, 250, 1120, { size: 58, font: FONT.hand, color: INK, rot: -0.03 });
    txt(g, PG.laugh.small, 130, 1240, { size: fitSize(PG.laugh.small, FONT.sans, 400, 44, 680), color: TP.laugh.small });
  },
  // 6 笑点右：光从脸后面放射出来
  (g, w, h) => {
    paper(g, w, h, 'left', TP.laugh.paper); g.save(); g.globalAlpha = 0.9; sunburst(g, w, h, 512, 560, ...TP.laugh.ray, 26); g.restore(); grain(g, w, h, 0.06);
    halftone(g, w, h, 'rgba(255,255,255,0.8)', (x, y) => (Math.hypot(x - 512, y - 560) - 420) / 900);
    torn(g, band(w, [1150, 1126, 1152, 1120, 1144], h + 60), TP.laugh.band, { seed: 22, deco: (q) => halftone(q, w, h, 'rgba(242,120,60,0.35)', (x, y) => (y - 1150) / 420) });
    tape(g, 30, 70, 170, 54, -0.5, '#f2b8c6', 3);
  },
  // 7 第 3 章左（参数表）
  (g, w, h) => {
    paper(g, w, h, 'right', TP.photo.paper);
    torn(g, band(w, [356, 378, 352, 380, 362], -60), TP.photo.band, { seed: 7, deco: (q) => snowfall(q, w, 0, 390, 34, 41, '#ffffff', false, HEAD_BOX) });
    header(g, 'no.3', PG.photo.title, PG.photo.sub, ...PG.photo.count, { ink: TP.photo.ink || INK, soft: TP.photo.soft || '#33536b', red: TP.photo.red || '#c22f22' });
    const rows = PG.photo.specs;
    rows.forEach(([k, v], i) => {
      const y = 486 + i * 108;
      if (i % 2 === 0) { g.fillStyle = 'rgba(255,255,255,0.85)'; rr(g, 70, y - 72, w - 140, 108, 16); g.fill(); }
      const kw = Math.max(...rows.map(([k]) => k.length * (/^[ -~]+$/.test(k) ? 28 : 40))) + 150; // 英文字母窄，少留一点，免得右边的字压到贴纸下面
      txt(g, k, 104, y, { size: 38, weight: 600, color: TP.photo.key });
      txt(g, v, Math.max(300, kw), y, { size: fitSize(v, FONT.serif, 700, 58, (i === 1 ? 740 : i === 3 ? 770 : w - 110) - Math.max(300, kw)), font: FONT.serif, weight: 700 });
    });
    snowGround(g, w, h, 0.83, 17); stepTrail(g, 360, 1350, 660, 1130, 6);
    sealStamp(g, PG.photo.stamp, 800, 1240, 180, -0.12);
  },
  // 8 第 3 章右（雪地）
  (g, w, h) => {
    paper(g, w, h, 'left', TP.photo.sky); snowfall(g, w, 0, 700, 60, 43);
    torn(g, band(w, [560, 500, 590, 540, 470], h + 60), TP.photo.layers[0], { seed: 8 }); torn(g, band(w, [760, 720, 650, 700, 740], h + 60), TP.photo.layers[1], { seed: 9 }); torn(g, band(w, [930, 960, 900, 850, 900], h + 60), TP.photo.layers[2], { seed: 10 });
    stepTrail(g, 110, 1340, 300, 1010, 6);
    tape(g, 60, 80, 190, 56, -0.15, '#ffd36a', 2);
    txt(g, PG.photo.caption, 470, 1318, { size: fitSize(PG.photo.caption, FONT.hand, 400, 44, w - 470 - 56), font: FONT.hand, color: TP.photo.caption, rot: -0.02 });
  },
  // 9 发布会左：彩虹拱门的左半边，上面淌着玻璃水珠
  (g, w, h) => {
    paper(g, w, h, 'right', TP.launch.paper); rainbow(g, w, 1180, w, h);
    header(g, 'no.4', SPREADS[SP.launch].title, PG.launch.sub, ...PG.launch.count, { ink: '#1d1d1f', soft: '#6e6e73', red: '#e03a3e' });
    txt(g, PG.launch.big, 88, 490, { size: 112, font: FONT.sans, weight: 700, color: '#1d1d1f', lh: 1.04, spacing: -3 });
    txt(g, PG.launch.left, 92, 1306, { size: 48, font: FONT.hand, color: '#f5f5f7' });
  },
  // 10 发布会右：台子
  (g, w, h) => {
    paper(g, w, h, 'left', TP.launch.paper); rainbow(g, 0, 1180, w, h);
    txt(g, PG.launch.right, 300, 1306, { size: 48, font: FONT.hand, color: '#f5f5f7' });
  },
  // 11 第 3 章左：从右页的蛋糕往外放射
  (g, w, h) => {
    paper(g, w, h, 'right', TP.wish.paper); g.save(); g.globalAlpha = 0.85; sunburst(g, w, h, w + 485, 820, ...TP.wish.ray); g.restore(); grain(g, w, h, 0.06);
    torn(g, band(w, [1120, 1150, 1116, 1140, 1124], h + 60), TP.wish.foot, { seed: 11, deco: (q) => checks(q, w, h, 1040) });
    header(g, 'no.5', SPREADS[SP.wish].title, PG.wish.sub, ...PG.wish.count, { soft: '#7a5a22', red: '#c22f22' });
    txt(g, PG.wish.big, 88, 590, { size: 112, font: FONT.serif, weight: 700 });
    confetti(g, 620, 700, 990, 1060, 14, 51);
  },
  // 12 第 3 章右（桌布）
  (g, w, h) => {
    paper(g, w, h, 'left', TP.wish.paper); g.save(); g.globalAlpha = 0.85; sunburst(g, w, h, 485, 820, ...TP.wish.ray); g.restore(); grain(g, w, h, 0.06);
    confetti(g, 40, 60, w - 40, 640, 40, 53);
    torn(g, band(w, [1124, 900, 850, 862, 920], h + 60), TP.wish.foot, { seed: 12, deco: (q) => checks(q, w, h, 780) });
    tape(g, w - 190, 850, 170, 54, 0.22, '#f2b8c6', 5);
  },
  // 13 第 4 章左：上半页留给气球
  (g, w, h) => {
    paper(g, w, h, 'right', TP.finale.paper); confetti(g, 30, 30, w - 30, 660, 64, 55);
    stampCard(g, 46, 650, 932, 722);
    tape(g, 250, 612, 92, 38, -0.12, '#ffffff', 7); tape(g, 652, 526, 92, 38, 0.14, '#ffd36a', 9);
    txt(g, 'no.6', 104, 744, { size: 28, weight: 600, color: RED }); postmark(g, 800, 1120, 118, -0.18);
    txt(g, PG.finale.kicker, 102, 826, { size: 66, font: FONT.serifEn, style: 'italic', color: RED });
    txt(g, PG.finale.big, 98, 978, { size: fitSize(PG.finale.big, FONT.serif, 700, 116, 800), font: FONT.serif, weight: 700, lh: 1.1 });
    txt(g, PG.finale.small, 104, 1196, { size: fitSize(PG.finale.small, FONT.hand, 400, 48, 800), font: FONT.hand, color: '#6a6058' });
  },
  // 14 封底里：礼物立在后半页，字写在前面
  (g, w, h) => {
    endpaper(g, w, h, 'left', TP.finale.paper);
    g.save(); g.beginPath(); g.rect(4, 24, w - 28, h - 48); g.clip(); confetti(g, 30, 40, w - 40, 1000, 80, 57);
    torn(g, band(w, [960, 930, 956, 924, 950], h + 60), TP.finale.foot, { seed: 14 }); g.restore();
    txt(g, PG.end.big, 92, 1090, { size: fitSize(PG.end.big, FONT.serif, 700, 92, 820), font: FONT.serif, weight: 700 });
    txt(g, PG.end.small, 98, 1178, { size: 50, font: FONT.hand, color: '#6a6058' });
  },
  // 15 封底
  (g, w, h) => {
    cloth(g, w, h);
    txt(g, PG.back.text, w / 2, 600, { size: 40, color: TH.cover.backInk, align: 'center', lh: 1.6, weight: 500 });
    txt(g, B.bookName + (EN ? ' · VOL. 1 · ' : ' · 第一册 · ') + YEAR, w / 2, 760, { size: 22, color: TH.cover.backInk, align: 'center', spacing: 2 });
    g.save(); g.translate(600, 1140); g.fillStyle = '#fbf8f1'; g.shadowColor = 'rgba(0,0,0,0.2)'; g.shadowBlur = 8; g.fillRect(0, 0, 290, 140); g.shadowColor = 'transparent';
    rnd(41); let x = 18; while (x < 270) { const bw = rnd() < 0.5 ? 3 : 6; g.fillStyle = '#222'; g.fillRect(x, 16, bw, 80); x += bw + 2 + (rnd() * 5 | 0); }
    g.font = `500 15px ${FONT.mono}`; g.fillText(B.barcode, 20, 122); g.restore();
  },
];

// ---------------------------------------------------------------- 立体件
// 给内容描白边，做成“剪下来的卡纸”；背面是灰卡纸
function silhouette(A, border, color) {
  const S = cv(A.width, A.height), s = S.getContext('2d');
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; s.drawImage(A, Math.cos(a) * border, Math.sin(a) * border); }
  s.drawImage(A, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = color; s.fillRect(0, 0, S.width, S.height); return S;
}
function cutoutCanvas(image, width, rot, border) {
  const sc = width / image.width, A = cv(width + border * 2 + 4, image.height * sc + border * 2 + 4), a = A.getContext('2d');
  a.drawImage(image, border + 2, border + 2, width, image.height * sc);
  const S = silhouette(A, border, '#fcfaf5'); S.getContext('2d').drawImage(A, 0, 0); return S;
}
// draw(g, wpx, hpx) 在 (0,0)-(w,h) 里画，底边就是立在页上的那条线
export function pieceArt(id, wcm, hcm, draw, { border = 8 } = {}) {
  const pad = border + 3, w = Math.round(wcm * PPC), h = Math.round(hcm * PPC);
  const W2 = w + pad * 2, H2 = h + pad * 2;
  const front = art(id + ':f', W2, H2, (g) => {
    const A = cv(W2, H2), a = A.getContext('2d'); a.translate(pad, pad); draw(a, w, h);
    const S = silhouette(A, border, '#fcfaf5'); g.drawImage(S, 0, 0); g.drawImage(A, 0, 0);
  });
  const back = art(id + ':b', W2, H2, (g) => {
    const A = cv(W2, H2), a = A.getContext('2d'); a.translate(pad, pad); draw(a, w, h);
    g.drawImage(silhouette(A, border, '#cbc4b7'), 0, 0); g.globalCompositeOperation = 'source-atop'; grain(g, W2, H2, 0.2);
  });
  return { front, back, wcm: W2 / PPC, hcm: H2 / PPC, padcm: pad / PPC };
}

function drawMonitor(g, w, h) {
  const u = w / 11;
  g.fillStyle = '#d8ccb4'; rr(g, u * 3.6, h - u * 1.0, u * 3.8, u * 1.0, u * 0.3); g.fill();
  g.fillStyle = '#cdbfa5'; g.fillRect(u * 4.9, h - u * 2.2, u * 1.2, u * 1.3);
  g.fillStyle = '#efe6d2'; rr(g, 0, 0, w, h - u * 2.0, u * 0.7); g.fill();
  g.strokeStyle = 'rgba(120,100,70,0.35)'; g.lineWidth = 3; g.stroke();
  g.fillStyle = '#1d2c66'; rr(g, u * 0.75, u * 0.7, w - u * 1.5, u * 5.4, u * 0.35); g.fill();
  g.fillStyle = '#c9b996'; for (let i = 0; i < 6; i++) g.fillRect(u * 1.0 + i * u * 0.5, h - u * 3.0, u * 0.3, u * 0.6);
  g.fillStyle = '#8fd19e'; g.beginPath(); g.arc(w - u * 1.4, h - u * 2.75, u * 0.22, 0, 6.29); g.fill();
}
export const MONITOR_SCREEN = { x0: 0.75, y0: 0.7, w: 9.5, h: 5.4 }; // 厘米，相对左上角
function bubbleDraw(text, color, tcolor, stem, tail = 'l') {
  return (g, w, h) => {
    const bh = 1.7 * PPC;
    if (stem > 0) { g.fillStyle = '#efe7d6'; g.fillRect(w / 2 - 0.25 * PPC, bh, 0.5 * PPC, h - bh); }
    g.fillStyle = color; rr(g, 0, 0, w, bh - 0.35 * PPC, 0.45 * PPC); g.fill();
    g.beginPath(); const tx = tail === 'l' ? 0.6 * PPC : w - 0.6 * PPC; g.moveTo(tx - 10, bh - 0.4 * PPC); g.lineTo(tx + (tail === 'l' ? -14 : 14), bh - 2); g.lineTo(tx + 14, bh - 0.4 * PPC); g.fill();
    txt(g, text, w / 2, bh * 0.58, { size: 0.62 * PPC, weight: 600, color: tcolor, align: 'center' });
  };
}
// 中文一个字算一格，字母、数字、空格只占半格多一点
function bubbleWidth(text) { let n = 0; for (const c of text) n += c.charCodeAt(0) < 0x2e80 ? 0.6 : 1; return 1.2 + Math.max(1.4, n) * 0.66; }
function drawSnowflake(g, w, h) {
  const r = w * 0.45, cx = w / 2, cy = r + 4; g.fillStyle = '#efe7d6'; g.fillRect(cx - 5, cy, 10, h - cy);
  if (TH.motif !== 'flake') { for (const [q, c] of motifParts(TH.motif, r * 2, TH.motifColor)) { g.save(); g.translate(cx, cy); g.fillStyle = c; g.fill(q); g.restore(); } return; }
  g.strokeStyle = '#9fc4e8'; g.lineCap = 'round'; g.lineWidth = r * 0.13;
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.save(); g.translate(cx, cy); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r); g.moveTo(0, -r * 0.55); g.lineTo(-r * 0.25, -r * 0.8); g.moveTo(0, -r * 0.55); g.lineTo(r * 0.25, -r * 0.8); g.stroke(); g.restore(); }
}
function stringTo(g, x0, y0, x1, y1) {
  g.save(); g.strokeStyle = 'rgba(120,110,100,0.85)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x0, y0);
  g.bezierCurveTo(x0 + (x1 - x0) * 0.1 + 10, y0 + (y1 - y0) * 0.4, x1 - 12, y0 + (y1 - y0) * 0.6, x1, y1); g.stroke(); g.restore();
}
// 照片素材的宽高（像素），打包后不再需要原图
export const PIC = { cake: [509, 426], gift: [456, 505], balloonP: [359, 658], balloonR: [351, 465], baubles: [554, 476] };
// 封面圆窗里的人：只露上半身，头顶贴近圆窗上沿。两个人时脚底对齐、第二个人高一点（立绘按真实身高比例放）
function castImg(img, key) { const v = img[key]; return v && (v.stand || v); }
function coverCast(g, img, keys, cx, cy, R) {
  const list = keys.map((k) => castImg(img, k)).filter(Boolean); if (!list.length) return;
  const H = list.length > 1 ? R * 3.2 : R * 3.7, hk = list.length > 1 ? [0.93, 1] : [1], xs = list.length > 1 ? [-0.36, 0.4] : [0];
  const feet = cy - R * 0.84 + H;
  list.forEach((im, i) => { const h = H * hk[i], w = h * im.width / im.height, c = cutoutCanvas(im, w, 0, 10); g.drawImage(c, cx + xs[i] * R - c.width / 2, feet - h - 10); });
}
// 立起来的拍立得：白边、底下留宽，照片按 3:4 裁中间
function polaroidDraw(g, w, h, img) {
  g.fillStyle = '#fbf9f4'; g.fillRect(0, 0, w, h);
  const pad = w * 0.06, pw = w - pad * 2, ph = h - pad - w * 0.2;
  if (img) { const k = Math.max(pw / img.width, ph / img.height), sw = pw / k, sh = ph / k; g.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, pad, pad, pw, ph); }
  g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 2; g.strokeRect(pad, pad, pw, ph); grain(g, w, h, 0.05);
}
// 蛋糕照片里 8 根蜡烛烛芯的位置（占图宽、图高的比例）。照片里的火苗已经擦掉，换成能吹灭的火苗
export const CAKE_WICKS = [[0.2083, 0.0329], [0.2908, 0.0235], [0.3458, 0.0094], [0.4204, 0.0563], [0.4853, 0.0047], [0.5874, 0.0516], [0.6444, -0.0094], [0.6778, 0.0329]];

// ---------------------------------------------------------------- Clawd
// 按 Claude Code 终端里那只像素小橙人画：18 列 × 5 行，每格高是宽的两倍
const CLAWD = '#d97757';
function drawClawdPose(g, w, h, pose) {
  const u = w / 18, v = h / 5, px = (c, r, cw = 1, rh = 1) => g.fillRect(c * u - 0.5, r * v - 0.5, cw * u + 1, rh * v + 1);
  g.fillStyle = CLAWD; px(3, 0, 12, 4);
  const up = pose === 'happy' || pose === 'up' || pose === 'wow' || pose === 'squint';
  if (up) { px(1, 0, 1, 1); px(2, 1, 1, 1); px(15, 1, 1, 1); px(16, 0, 1, 1); } else { px(1, 2, 2, 1); px(15, 2, 2, 1); }
  [4, 6, 11, 13].forEach((c) => px(c, 4, 1, 1));
  g.fillStyle = INK;
  if (pose === 'blink') { px(5, 1.45, 1, 0.22); px(12, 1.45, 1, 0.22); }
  else if (pose === 'happy') {
    g.strokeStyle = INK; g.lineWidth = u * 0.5; g.lineCap = 'round'; g.lineJoin = 'round';
    for (const c of [5, 12]) { g.beginPath(); g.moveTo((c - 0.25) * u, 1.85 * v); g.lineTo((c + 0.5) * u, 1.15 * v); g.lineTo((c + 1.25) * u, 1.85 * v); g.stroke(); }
  } else if (pose === 'up') { px(5, 0.7, 1, 1.3); px(12, 0.7, 1, 1.3); }
  else if (pose === 'wow') { px(4.6, 0.6, 1.8, 1.3); px(11.6, 0.6, 1.8, 1.3); g.fillStyle = '#fff'; px(5.6, 0.72, 0.55, 0.3); px(12.6, 0.72, 0.55, 0.3); }
  else if (pose === 'squint') { // 笑到眯眼：> <
    g.strokeStyle = INK; g.lineWidth = u * 0.5; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(4.8 * u, 1.05 * v); g.lineTo(6.1 * u, 1.45 * v); g.lineTo(4.8 * u, 1.85 * v); g.stroke();
    g.beginPath(); g.moveTo(13.2 * u, 1.05 * v); g.lineTo(11.9 * u, 1.45 * v); g.lineTo(13.2 * u, 1.85 * v); g.stroke();
  } else if (pose === 'love') { // 像素小爱心当眼睛
    g.fillStyle = '#d8304f'; const s = 0.5;
    for (const c of [4.75, 11.75]) [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1], [1, 2]].forEach(([i, j]) => px(c + i * s, 0.95 + j * s * 0.5, s, s * 0.5));
  } else if (pose === 'sleep') { px(4.8, 1.6, 1.4, 0.2); px(11.8, 1.6, 1.4, 0.2); }
  else { const e = pose === 'l' ? -1 : pose === 'r' ? 1 : 0; px(5 + e, 1, 1, 1); px(12 + e, 1, 1, 1); }
}
export const CLAWD_POSES = ['c', 'l', 'r', 'blink', 'happy', 'up', 'wow', 'squint', 'love', 'sleep'];
// Clawd 每一页的小装扮：也是剪下来的卡纸，戴在头上（墨镜挂在眼睛前面）。[宽, 高]，厘米
export const CLAWD_WEAR = { phones: [4.9, 2.5], beanie: [3.5, 1.7], shades: [3.7, 0.86], party: [1.9, 2.5], nightcap: [3.3, 2.3], cape: [4.7, 1.66] };
const CAPE_BACK = [6.5, 4.05]; // 披风分两片：身后一大片，身前两道衣襟和一枚星扣
export function wearArt(kind) {
  const [wcm, hcm] = kind === 'capeback' ? CAPE_BACK : CLAWD_WEAR[kind], PI = Math.PI, gold = '#dcae5a', velvet = (y0, y1) => { const v = g0.createLinearGradient(0, y0, 0, y1); v.addColorStop(0, '#7566c4'); v.addColorStop(1, '#43378a'); return v; }, spark = (x, y, r) => { g0.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4 - PI / 2, q = i % 2 ? r * 0.3 : r; g0.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g0.closePath(); g0.fill(); }; let g0 = null;
  return pieceArt('wear_' + kind, wcm, hcm, (g, w, h) => {
    g.lineJoin = 'round'; g.lineCap = 'round'; g0 = g;
    if (kind === 'capeback') { // 立领、两肩、散开的下摆，下摆一道金边
      const P = (m) => { g.beginPath(); g.moveTo(w * 0.2 + m, h * 0.02 + m); g.quadraticCurveTo(w * 0.3, h * 0.16 + m, w * 0.36, h * 0.2 + m); g.lineTo(w * 0.64, h * 0.2 + m); g.quadraticCurveTo(w * 0.7, h * 0.16 + m, w * 0.8 - m, h * 0.02 + m); g.quadraticCurveTo(w * 0.83 - m, h * 0.3, w * 0.86 - m, h * 0.42); g.quadraticCurveTo(w * 0.92 - m, h * 0.7, w - m, h * 0.93 - m); for (let i = 0; i < 5; i++) { const x0 = w - m - (w - 2 * m) * i / 5, x1 = w - m - (w - 2 * m) * (i + 1) / 5; g.quadraticCurveTo((x0 + x1) / 2, h * 1.05 - m, x1, h * 0.93 - m); } g.quadraticCurveTo(w * 0.08 + m, h * 0.7, w * 0.14 + m, h * 0.42); g.quadraticCurveTo(w * 0.17 + m, h * 0.3, w * 0.2 + m, h * 0.02 + m); g.closePath(); };
      P(0); g.fillStyle = velvet(0, h); g.fill(); g.save(); g.clip(); for (const x of [0.1, 0.22, 0.78, 0.9]) { const v = g.createLinearGradient(w * (x - 0.05), 0, w * (x + 0.05), 0); v.addColorStop(0, 'rgba(8,6,26,0)'); v.addColorStop(0.5, 'rgba(8,6,26,.42)'); v.addColorStop(1, 'rgba(150,140,220,.16)'); g.fillStyle = v; g.beginPath(); g.moveTo(w * (0.5 + (x - 0.5) * 0.62) - w * 0.02, h * 0.2); g.lineTo(w * (x - 0.05), h); g.lineTo(w * (x + 0.05), h); g.fill(); }
      g.fillStyle = gold; [[0.13, 0.8, 0.055], [0.19, 0.56, 0.035], [0.87, 0.8, 0.055], [0.81, 0.56, 0.035], [0.24, 0.24, 0.03], [0.76, 0.24, 0.03], [0.08, 0.93, 0.02], [0.92, 0.92, 0.02], [0.9, 0.62, 0.018], [0.1, 0.65, 0.018]].forEach(([x, y, r]) => spark(w * x, h * y, h * r)); g.restore(); P(h * 0.022); g.strokeStyle = gold; g.lineWidth = h * 0.018; g.stroke();
    } else if (kind === 'cape') { // 身前：衣襟只搭在两边，不挡脸；中间一条链子、一枚星扣
      for (const q of [0, 1]) { g.save(); if (q) { g.translate(w, 0); g.scale(-1, 1); } g.beginPath(); g.moveTo(w * 0.07, h * 0.05); g.quadraticCurveTo(w * 0.14, -h * 0.02, w * 0.215, h * 0.07); g.quadraticCurveTo(w * 0.2, h * 0.5, w * 0.15, h * 0.98); g.lineTo(w * 0.005, h * 0.98); g.quadraticCurveTo(w * 0.01, h * 0.4, w * 0.07, h * 0.05); g.closePath(); g.fillStyle = velvet(0, h); g.fill(); g.strokeStyle = gold; g.lineWidth = h * 0.05; g.beginPath(); g.moveTo(w * 0.205, h * 0.09); g.quadraticCurveTo(w * 0.192, h * 0.5, w * 0.142, h * 0.95); g.stroke(); g.fillStyle = gold; spark(w * 0.095, h * 0.42, h * 0.085); spark(w * 0.07, h * 0.76, h * 0.06); g.restore(); }
      g.strokeStyle = gold; g.lineWidth = h * 0.06; g.beginPath(); g.moveTo(w * 0.2, h * 0.14); g.quadraticCurveTo(w * 0.5, h * 0.42, w * 0.8, h * 0.14); g.stroke(); g.fillStyle = '#a87a2c'; spark(w * 0.5, h * 0.3, h * 0.27); g.fillStyle = '#ffe2a0'; spark(w * 0.5, h * 0.29, h * 0.2);
    } else if (kind === 'phones') { // 头戴耳机：一根弧形头梁，两边是耳罩
      g.strokeStyle = '#3a3f4a'; g.lineWidth = h * 0.12; g.beginPath(); g.ellipse(w / 2, h * 0.62, w * 0.4, h * 0.5, 0, PI, 0); g.stroke();
      for (const x of [w * 0.02, w * 0.8]) { g.fillStyle = '#e8584a'; rr(g, x, h * 0.48, w * 0.18, h * 0.52, w * 0.05); g.fill(); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x + w * 0.03, h * 0.55, w * 0.04, h * 0.3); }
    } else if (kind === 'beanie') { // 毛线帽：半圆帽身、翻边、顶上一个毛球
      g.fillStyle = '#9fc8ee'; g.beginPath(); g.ellipse(w / 2, h * 0.78, w * 0.46, h * 0.6, 0, PI, 0); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.55)'; for (let x = w * 0.14; x < w * 0.9; x += w * 0.1) g.fillRect(x, h * 0.3, w * 0.03, h * 0.42);
      g.fillStyle = '#fdf7ea'; rr(g, 0, h * 0.66, w, h * 0.34, h * 0.08); g.fill(); g.fillStyle = 'rgba(120,140,170,0.25)'; for (let x = w * 0.04; x < w; x += w * 0.06) g.fillRect(x, h * 0.7, w * 0.02, h * 0.26);
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(w / 2, h * 0.16, h * 0.16, 0, 7); g.fill();
    } else if (kind === 'shades') { // 像素墨镜
      const u = w / 12, v = h / 3; g.fillStyle = '#1d1d1f';
      g.fillRect(0, 0, w, v); g.fillRect(u * 0.5, v, u * 4, v * 2); g.fillRect(u * 7.5, v, u * 4, v * 2);
      g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(u * 1.3, v * 1.2, u * 0.8, v * 0.55); g.fillRect(u * 8.3, v * 1.2, u * 0.8, v * 0.55);
    } else if (kind === 'party') { // 尖尖的派对帽
      g.fillStyle = '#ffd36a'; g.beginPath(); g.moveTo(w * 0.06, h); g.lineTo(w * 0.5, h * 0.2); g.lineTo(w * 0.94, h); g.closePath(); g.fill();
      g.save(); g.clip(); g.strokeStyle = '#f2a9b9'; g.lineWidth = w * 0.16; for (let k = -2; k < 6; k++) { g.beginPath(); g.moveTo(-w * 0.2, h * (0.2 + k * 0.24)); g.lineTo(w * 1.2, h * (0.45 + k * 0.24)); g.stroke(); } g.restore();
      g.fillStyle = '#d8402e'; g.beginPath(); g.arc(w * 0.5, h * 0.14, h * 0.13, 0, 7); g.fill();
    } else if (kind === 'nightcap') { // 睡帽：往一边耷拉下来
      g.fillStyle = '#7f95c9'; g.beginPath(); g.moveTo(w * 0.04, h * 0.84); g.quadraticCurveTo(w * 0.3, h * 0.05, w * 0.78, h * 0.2); g.quadraticCurveTo(w * 0.62, h * 0.5, w * 0.96, h * 0.84); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.75)'; [[0.36, 0.42], [0.55, 0.3], [0.48, 0.62], [0.7, 0.6]].forEach(([x, y]) => { g.beginPath(); g.arc(w * x, h * y, h * 0.04, 0, 7); g.fill(); });
      g.fillStyle = '#fdf7ea'; rr(g, 0, h * 0.72, w, h * 0.28, h * 0.08); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(w * 0.82, h * 0.22, h * 0.13, 0, 7); g.fill();
    }
  }, { border: 6 });
}
export const CLAWD_SIZE = [5.6, 5.6 * 10 / 18];
export function clawdArt(pose) { return pieceArt('clawd_' + pose, CLAWD_SIZE[0], CLAWD_SIZE[1], (g, w, h) => drawClawdPose(g, w, h, pose), { border: 7 }); }
// 细做的 Clawd：Blender 里建的立体模型，十个表情排成 5×2 一张图。1 格 = 画面 23 格宽里的一格，和像素版的一格一样大
const CK = { u: 5.6 / 18, cols: 5, w: 23, h: 14, lift: { cape: 0.36, plain: 0.98 }, hw: { cape: 2.55, plain: 1.95 } };
export function clawdPic(sheet, kind, pose) {
  const i = CLAWD_POSES.indexOf(pose), sw = sheet.width / CK.cols, sh = sheet.height / 2, pad = 6, put = (a) => a.drawImage(sheet, (i % CK.cols) * sw, Math.floor(i / CK.cols) * sh, sw, sh, pad, pad, sw, sh), W2 = Math.round(sw) + pad * 2, H2 = Math.round(sh) + pad * 2, k = CK.w * CK.u / sw;
  const front = art(`clawd3_${kind}_${pose}:f`, W2, H2, (g) => { const A = cv(W2, H2); put(A.getContext('2d')); g.drawImage(silhouette(A, 3.5, '#fdfbf6'), 0, 0); g.drawImage(A, 0, 0); });
  const back = art(`clawd3_${kind}_${pose}:b`, W2, H2, (g) => { const A = cv(W2, H2); put(A.getContext('2d')); g.drawImage(silhouette(A, 3.5, '#cbc4b7'), 0, 0); g.globalCompositeOperation = 'source-atop'; grain(g, W2, H2, 0.2); });
  return { front, back, wcm: W2 * k, hcm: H2 * k, padcm: pad * k + CK.lift[kind] * CK.u - 0.02, hw: CK.hw[kind] };
}
// Clawd 头上的对话气泡。side 决定小尾巴在左、中、右，靠近屏幕边时气泡往里让
export const TAIL = { l: 0.2, c: 0.5, r: 0.8 };
export function sayArt(text, side = 'c') {
  const key = 'say:' + side + ':' + text; if (BAKED && BAKED[key]) return BAKED[key];
  const S = 2, size = 30 * S, pad = 22 * S, tail = 16 * S, m = cv(10, 10).getContext('2d');
  m.font = `${size}px ${FONT.hand}`; const tw = Math.ceil(m.measureText(text).width);
  const w = tw + pad * 2, h = size + pad * 1.3 + tail;
  const tx = w * TAIL[side];
  return art('say:' + side + ':' + text, w, h, (g) => {
    const bh = h - tail; g.fillStyle = '#fffdf7'; g.strokeStyle = 'rgba(43,38,34,0.55)'; g.lineWidth = 2.5 * S;
    rr(g, 3, 3, w - 6, bh - 6, 22 * S); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(tx - tail * 0.8, bh - 4.5); g.lineTo(tx, h - 3); g.lineTo(tx + tail * 0.8, bh - 4.5); g.fill(); g.stroke();
    g.fillRect(tx - tail * 0.8 + 2, bh - 9, tail * 1.6 - 4, 7);
    txt(g, text, w / 2, bh / 2 + size * 0.36, { size, font: FONT.hand, color: INK, align: 'center' });
  });
}

// 折叠屏手机：两片机身，翻到这页时立起来再弹开，半折着像个帐篷。屏幕上默认画一个月历，圈出 phone.date 那天，
// 底下按打开那天的日期算还有几天。内容里给了 assets.phone（自己手机的截图），屏幕就换成那张图
const PHONE_SANS = '"PingFang SC", "Helvetica Neue", "Microsoft YaHei", sans-serif';
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// 圈哪天、离今天还有几天。只写了月-日（或者那天已经过了）就算下一次
export function phoneDay(P, now = new Date()) {
  const parts = String(P.date || '12-24').split('-').map(Number), [m, d] = parts.slice(-2), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let y = parts.length === 3 ? parts[0] : today.getFullYear(), day = new Date(y, m - 1, d);
  if (day < today) { y = today.getFullYear() + (new Date(today.getFullYear(), m - 1, d) < today ? 1 : 0); day = new Date(y, m - 1, d); }
  return { y, m, d, left: Math.round((day - today) / 864e5), today };
}
function calLayout(w, h, P) {
  const D = phoneDay(P), first = new Date(D.y, D.m - 1, 1).getDay(), days = new Date(D.y, D.m, 0).getDate(), rows = Math.ceil((first + days) / 7);
  const s = h / 100, top = 19 * s, colW = (w * 0.86) / 7, x0 = w * 0.07, rowH = (h - top - 17 * s) / (rows + 1);
  const cell = (n) => { const i = n + first - 1; return [x0 + colW * (i % 7 + 0.5), top + rowH * (Math.floor(i / 7) + 1.7)]; };
  return { D, first, days, rows, s, top, colW, x0, rowH, cell, r: Math.min(colW, rowH) * 0.44 };
}
function phoneCalendar(g, x, y, w, h, P) {
  const L = calLayout(w, h, P), { D, s } = L, RED = '#e8231b', BLUE = '#1746e0', PALE = '#9db2f0', prevDays = new Date(D.y, D.m - 1, 0).getDate();
  g.save(); g.translate(x, y);
  g.fillStyle = '#f4f4f1'; g.fillRect(0, 0, w, h);
  g.textBaseline = 'alphabetic'; g.fillStyle = RED; g.font = `700 ${8.2 * s}px ${PHONE_SANS}`;
  g.textAlign = 'left'; g.fillText(`${MONTHS[D.m - 1]} ${D.y}`, w * 0.075, 13.5 * s);
  g.textAlign = 'right'; g.fillText(P.time || '9:41', w * 0.93, 13.5 * s);
  if (P.mark) { // 放在月份和时间中间的空当里：英文月份长，挤不下就缩小一点，不压到旁边的字
    const t = '♥\uFE0E ' + P.mark, gap = 3.5 * s, a = w * 0.075 + g.measureText(`${MONTHS[D.m - 1]} ${D.y}`).width + gap, b = w * 0.93 - g.measureText(P.time || '9:41').width - gap, k = Math.min(1, (b - a) / g.measureText(t).width);
    g.font = `700 ${8.2 * s * k}px ${PHONE_SANS}`; const half = g.measureText(t).width / 2; g.textAlign = 'center'; g.fillText(t, Math.max(a + half, Math.min(b - half, w * 0.6)), 13.5 * s);
  }
  g.textAlign = 'center';
  'SMTWTFS'.split('').forEach((c, i) => { g.fillStyle = BLUE; g.font = `700 ${7 * s}px ${PHONE_SANS}`; g.fillText(c, L.x0 + L.colW * (i + 0.5), L.top + L.rowH * 0.7); });
  const isToday = (n) => D.today.getFullYear() === D.y && D.today.getMonth() === D.m - 1 && D.today.getDate() === n;
  for (let i = 0; i < L.rows * 7; i++) {
    const n = i - L.first + 1, [cx, cy] = L.cell(n);
    let label = n, col = BLUE; if (n < 1) { label = prevDays + n; col = PALE; } else if (n > L.days) { label = n - L.days; col = PALE; }
    if (n === D.d) { g.fillStyle = RED; g.beginPath(); g.arc(cx, cy - 2.5 * s, L.r, 0, 6.29); g.fill(); col = '#ffffff'; }
    else if (isToday(n) && D.left > 0) { g.strokeStyle = BLUE; g.lineWidth = 0.7 * s; g.beginPath(); g.arc(cx, cy - 2.5 * s, L.r * 0.92, 0, 6.29); g.stroke(); }
    g.fillStyle = col; g.font = `${n === D.d ? 700 : 600} ${7.2 * s}px ${PHONE_SANS}`; g.fillText(String(label), cx, cy);
  }
  if (P.countdown !== false) { // 倒数：按打开这本书那天算
    const t = EN
      ? (D.left === 0 ? `Today is ${P.mark || 'the day'}!` : `${D.left} ${D.left === 1 ? 'day' : 'days'} until ${P.mark || 'the day'}`)
      : (D.left === 0 ? `今天就是${P.mark || '这天'}` : `离${P.mark || '这天'}还有 ${D.left} 天`);
    g.fillStyle = RED; g.font = `700 ${6.6 * s}px ${PHONE_SANS}`; g.textAlign = 'left'; g.fillText(t, w * 0.075, h - 5.5 * s);
  }
  g.restore();
}
function phoneScreen(g, x, y, w, h, P, shot) {
  if (!shot) return phoneCalendar(g, x, y, w, h, P);
  const k = Math.max(w / shot.width, h / shot.height), sw = w / k, sh = h / k; // 铺满屏幕，多出来的裁掉
  g.drawImage(shot, (shot.width - sw) / 2, (shot.height - sh) / 2, sw, sh, x, y, w, h);
}
const phoneRect = (w, h) => { const R = h * 0.13, rim = h * 0.022, bez = h * 0.04, sx = rim + bez; return { R, rim, sx, sy: sx, sw: w - sx * 2, sh: h - sx * 2, sr: R - rim - bez * 0.6 }; };
function drawPhone(g, w, h, on, P, shot) {
  const { R, rim, sx, sy, sw, sh, sr } = phoneRect(w, h);
  const lg = g.createLinearGradient(0, 0, 0, h); lg.addColorStop(0, '#eeede9'); lg.addColorStop(0.5, '#b4b3ae'); lg.addColorStop(1, '#dddcd7');
  g.fillStyle = lg; rr(g, 0, 0, w, h, R); g.fill();
  g.fillStyle = '#0a0a0b'; rr(g, rim, rim, w - rim * 2, h - rim * 2, R - rim); g.fill();
  g.save(); rr(g, sx, sy, sw, sh, sr); g.clip();
  if (on) phoneScreen(g, sx, sy, sw, sh, P, shot);
  else { const d = g.createLinearGradient(sx, sy, sx + sw, sy + sh); d.addColorStop(0, '#1d1f24'); d.addColorStop(1, '#07080a'); g.fillStyle = d; g.fillRect(sx, sy, sw, sh); }
  const gl = g.createLinearGradient(sx, sy, sx + sw * 0.6, sy + sh); gl.addColorStop(0, 'rgba(255,255,255,0.10)'); gl.addColorStop(0.45, 'rgba(255,255,255,0.03)'); gl.addColorStop(0.46, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.fillRect(sx, sy, sw, sh);
  g.restore();
  const cr = h * 0.032, cx = sx + sw - cr * 2.7, cy = sy + sh - cr * 2.7; // 前摄开孔在右下角
  g.fillStyle = '#050506'; g.beginPath(); g.arc(cx, cy, cr, 0, 6.29); g.fill(); g.fillStyle = 'rgba(90,110,160,0.55)'; g.beginPath(); g.arc(cx - cr * 0.25, cy - cr * 0.25, cr * 0.35, 0, 6.29); g.fill();
}
// 手机的几张图。黑屏那张固定，可以烘焙；亮屏和放大的截图里有倒数，每次打开现画
export const PHONE_PPC = PPC * 2;
export function phoneArts(P, shot) {
  const w = Math.round((P.w || 9.2) * PHONE_PPC), h = Math.round(w * 0.6);
  const off = art('phoneOff', w, h, (g) => drawPhone(g, w, h, false, P, shot));
  const on = cv(w, h); drawPhone(on.getContext('2d'), w, h, true, P, shot);
  // 圈出来那天在整张图上的位置（0-1），给亮屏后的波纹用
  const { sx, sy, sw, sh } = phoneRect(w, h), L = calLayout(sw, sh, P), [dx, dy] = L.cell(L.D.d);
  const dot = shot ? null : { u: (sx + dx) / w, v: (sy + dy - 2.5 * L.s) / h, r: L.r / w };
  return { off, on, dot, w, h };
}
export function phoneShot(shot) {
  const P = COPY.phone || {}, c = cv(1500, 900), g = c.getContext('2d');
  g.save(); rr(g, 0, 0, 1500, 900, 54); g.clip(); phoneScreen(g, 0, 0, 1500, 900, P, shot); g.restore(); return c;
}

// 立体件清单（分步异步版）：每画完一件就让出主线程，在线未烘焙模式下不会卡死页面
export async function buildPiecesAsync(img, step = null) {
  const P = [], y = async () => { if (step) await step(P.length); };
  const add = async (o) => { P.push(o); await y(); return o; };
  await add({ id: 'monitor', face: 4, x: 9.6, z: 17.2, ...pieceArt('monitor', 11, 9.6, drawMonitor), struts: [-3, 3], action: 'beat', screen: true });
  const bc = [['#ffffff', '#1d2c66', 'l'], ['#f29bb0', '#2b2622', 'r'], ['#9fd3ff', '#1d2c66', 'l']];
  const bp = [[3.2, 10.6, 4.2], [15.6, 11.6, 5.6], [16.0, 21.8, 2.6]];
  for (let i = 0; i < COPY.bubbles.length; i++) { const t = COPY.bubbles[i], [c, tc, tail] = bc[i], [x, z, stem] = bp[i]; await add({ id: 'bub' + i, face: 4, x, z, ...pieceArt('bub' + i, bubbleWidth(t), 1.7 + stem, bubbleDraw(t, c, tc, stem, tail)), struts: [0], delay: 0.3 + i * 0.12, action: i === 2 ? 'laugh' : undefined }); }
  const hw = 10.4, hh = hw * 1.2;
  await add({ id: 'photo', face: 8, x: 9.8, z: 21.0, ...pieceArt('photo', hw, hh, (g, w, h) => polaroidDraw(g, w, h, img.photo), { border: 8 }), struts: [-3.5, 3.5], action: 'photo', delay: 0.05 });
  await add({ id: 'snow1', face: 8, x: 3.2, z: 12.0, ...pieceArt('snow1', 3.2, 6.5, drawSnowflake), struts: [0], delay: 0.35 });
  await add({ id: 'snow2', face: 8, x: 16.4, z: 14.0, ...pieceArt('snow2', 2.4, 5.0, drawSnowflake), struts: [0], delay: 0.45 });
  const pic = (key) => (g, w, h) => g.drawImage(img[key], 0, 0, w, h);
  const cw = 11.2;
  await add({ id: 'cake', face: 12, x: 9.0, z: 20.4, ...pieceArt('cake', cw, cw * PIC.cake[1] / PIC.cake[0], pic('cake'), { border: 9 }), struts: [-3, 3], delay: 0.05, action: 'candle', wicks: CAKE_WICKS });
  const pw = 6.4, ph = pw * PIC.balloonP[1] / PIC.balloonP[0];
  await add({ id: 'balloonP', face: 13, x: 5.4, z: 11.6, ...pieceArt('balloonP', pw, ph, (g, w, h) => { stringTo(g, w * 0.5, h * 0.62, w * 0.5, h); g.drawImage(img.balloonP, 0, 0, w, h); }, { border: 7 }), struts: [], delay: 0.1, action: 'pop', sway: 0.9 });
  const rw = 6.0, rh = rw * PIC.balloonR[1] / PIC.balloonR[0], rTot = rh + 4.2;
  await add({ id: 'balloonR', face: 13, x: 13.0, z: 10.0, ...pieceArt('balloonR', rw, rTot, (g, w, h) => { const ih = rh * PPC; stringTo(g, w * 0.347, ih * 0.835, w * 0.5, h); g.drawImage(img.balloonR, 0, 0, w, ih); }, { border: 7 }), struts: [], delay: 0.25, action: 'pop', sway: 1.2 });
  const gw = 7.6;
  await add({ id: 'gift', face: 14, x: 12.8, z: 16.2, ...pieceArt('gift', gw, gw * PIC.gift[1] / PIC.gift[0], pic('gift'), { border: 9 }), struts: [-2, 2], delay: 0.15, action: 'burst' });
  const bw = 5.6;
  await add({ id: 'baubles', face: 14, x: 5.0, z: 15.4, ...pieceArt('baubles', bw, bw * PIC.baubles[1] / PIC.baubles[0], pic('baubles'), { border: 8 }), struts: [0], delay: 0.3, action: 'jingle' });
  const lw = 11.6; const A = pieceArt('faceA', lw, lw, (g, w, h) => drawLaugh(g, w, h, 0), { border: 10 }); await y();
  const B = pieceArt('faceB', lw, lw, (g, w, h) => drawLaugh(g, w, h, 1), { border: 10 });
  await add({ id: 'face', face: 6, x: 9.5, z: 16.4, ...A, alt: B.front, struts: [-3, 3], action: 'laugh', delay: 0.05 });
  for (const [i, [t, c, tc, x, z, stem, tail]] of [[HA_BUBBLES[0], '#ffffff', INK, 2.6, 12.2, 5.0, 'r'], [HA_BUBBLES[1], '#d8402e', '#ffffff', 16.4, 13.2, 6.4, 'l'], [HA_BUBBLES[2], '#ffffff', INK, 15.4, 22.2, 2.4, 'l']].entries()) {
    await add({ id: 'hab' + i, face: 6, x, z, ...pieceArt('hab' + i, bubbleWidth(t), 1.7 + stem, bubbleDraw(t, c, tc, stem, tail)), struts: [0], delay: 0.3 + i * 0.12, action: 'laugh' });
  }
  await add({ id: 'keynote', face: 10, x: 11.0, z: 10.8, ...pieceArt('keynote', KEYNOTE.w, KEYNOTE.h, drawKeynote), struts: [-4, 4], action: 'slide', delay: 0.05 });
  if (COPY.phone) {
    const P2 = COPY.phone, A2 = phoneArts(P2, img.phone), fw = P2.w || 9.2, fh = fw * 0.6;
    await add({ id: 'phone', face: 2, x: P2.x || 6.0, z: P2.z || 24.2, front: A2.off, back: A2.off, alt: A2.on, wcm: fw, hcm: fh, padcm: 0, phone: { T: 0.24, lean: 0.4, dot: A2.dot }, struts: [], yaw: 0.14, action: 'phone', delay: 0.15 });
  }
  const PERSON_CM = 13.0;
  const DIMS = (typeof window !== 'undefined' && window.__DIMS) || {}, dim = (im, key) => (im ? [im.width, im.height] : DIMS[key]);
  const pd = dim(img.presenter, 'presenter');
  if (pd) {
    const kh = PERSON_CM, kw = kh * pd[0] / pd[1];
    await add({ id: 'presenter', face: 10, x: 3.0, z: 18.4, ...pieceArt('presenter', kw, kh, (g, w, h) => g.drawImage(img.presenter, 0, 0, w, h), { border: 9 }), struts: [-0.9, 0.9], action: 'slide', delay: 0.25 });
  }
  const wd = dim(img.wisher && img.wisher.stand, 'wisher');
  if (wd) {
    const W = img.wisher || {}, wh = PERSON_CM * 0.93, ww = wh * wd[0] / wd[1], poses = {};
    for (const k of ['stand', 'wish', 'happy', 'wave']) { if (W[k] || DIMS.wisher) { poses[k] = pieceArt('wisher_' + k, ww, wh, (g, w, h) => g.drawImage(W[k], 0, 0, w, h), { border: 9 }).front; await y(); } }
    await add({ id: 'wisher', face: 12, x: 16.0, z: 18.6, ...pieceArt('wisher_stand', ww, wh, (g, w, h) => g.drawImage(W.stand, 0, 0, w, h), { border: 9 }), poses, struts: [-1, 1], action: 'wave', delay: 0.2 });
  }
  return P;
}

// 立体件清单。face：贴在哪一面；x：中心离这一面左边多少厘米；z：底边离这一面上边多少厘米（立起来前朝上边倒）
export function buildPieces(img) {
  const P = [];
  const add = (o) => { P.push(o); return o; };
  add({ id: 'monitor', face: 4, x: 9.6, z: 17.2, ...pieceArt('monitor', 11, 9.6, drawMonitor), struts: [-3, 3], action: 'beat', screen: true });
  const bc = [['#ffffff', '#1d2c66', 'l'], ['#f29bb0', '#2b2622', 'r'], ['#9fd3ff', '#1d2c66', 'l']];
  const bp = [[3.2, 10.6, 4.2], [15.6, 11.6, 5.6], [16.0, 21.8, 2.6]];
  COPY.bubbles.forEach((t, i) => { const [c, tc, tail] = bc[i], [x, z, stem] = bp[i]; add({ id: 'bub' + i, face: 4, x, z, ...pieceArt('bub' + i, bubbleWidth(t), 1.7 + stem, bubbleDraw(t, c, tc, stem, tail)), struts: [0], delay: 0.3 + i * 0.12, action: i === 2 ? 'laugh' : undefined }); });
  // 合照：一张立起来的拍立得，宽 10.4 厘米，和书页、蛋糕一个尺度
  const hw = 10.4, hh = hw * 1.2;
  add({ id: 'photo', face: 8, x: 9.8, z: 21.0, ...pieceArt('photo', hw, hh, (g, w, h) => polaroidDraw(g, w, h, img.photo), { border: 8 }), struts: [-3.5, 3.5], action: 'photo', delay: 0.05 });
  add({ id: 'snow1', face: 8, x: 3.2, z: 12.0, ...pieceArt('snow1', 3.2, 6.5, drawSnowflake), struts: [0], delay: 0.35 });
  add({ id: 'snow2', face: 8, x: 16.4, z: 14.0, ...pieceArt('snow2', 2.4, 5.0, drawSnowflake), struts: [0], delay: 0.45 });
  // 蛋糕、礼物、气球、彩球：CC0 照片（StockSnap）抠图后当卡纸剪下来，来源见 NOTICE-ASSETS.md
  const pic = (key) => (g, w, h) => g.drawImage(img[key], 0, 0, w, h);
  const cw = 11.2;
  add({ id: 'cake', face: 12, x: 9.0, z: 20.4, ...pieceArt('cake', cw, cw * PIC.cake[1] / PIC.cake[0], pic('cake'), { border: 9 }), struts: [-3, 3], delay: 0.05, action: 'candle', wicks: CAKE_WICKS });
  const pw = 6.4, ph = pw * PIC.balloonP[1] / PIC.balloonP[0];
  add({ id: 'balloonP', face: 13, x: 5.4, z: 11.6, ...pieceArt('balloonP', pw, ph, (g, w, h) => { stringTo(g, w * 0.5, h * 0.62, w * 0.5, h); g.drawImage(img.balloonP, 0, 0, w, h); }, { border: 7 }), struts: [], delay: 0.1, action: 'pop', sway: 0.9 });
  const rw = 6.0, rh = rw * PIC.balloonR[1] / PIC.balloonR[0], rTot = rh + 4.2;
  add({ id: 'balloonR', face: 13, x: 13.0, z: 10.0, ...pieceArt('balloonR', rw, rTot, (g, w, h) => { const ih = rh * PPC; stringTo(g, w * 0.347, ih * 0.835, w * 0.5, h); g.drawImage(img.balloonR, 0, 0, w, ih); }, { border: 7 }), struts: [], delay: 0.25, action: 'pop', sway: 1.2 });
  const gw = 7.6;
  add({ id: 'gift', face: 14, x: 12.8, z: 16.2, ...pieceArt('gift', gw, gw * PIC.gift[1] / PIC.gift[0], pic('gift'), { border: 9 }), struts: [-2, 2], delay: 0.15, action: 'burst' });
  const bw = 5.6;
  add({ id: 'baubles', face: 14, x: 5.0, z: 15.4, ...pieceArt('baubles', bw, bw * PIC.baubles[1] / PIC.baubles[0], pic('baubles'), { border: 8 }), struts: [0], delay: 0.3, action: 'jingle' });
  // 笑点：一张脸，闭嘴、张嘴两张图轮着换
  const lw = 11.6; const A = pieceArt('faceA', lw, lw, (g, w, h) => drawLaugh(g, w, h, 0), { border: 10 }), B = pieceArt('faceB', lw, lw, (g, w, h) => drawLaugh(g, w, h, 1), { border: 10 });
  add({ id: 'face', face: 6, x: 9.5, z: 16.4, ...A, alt: B.front, struts: [-3, 3], action: 'laugh', delay: 0.05 });
  [[HA_BUBBLES[0], '#ffffff', INK, 2.6, 12.2, 5.0, 'r'], [HA_BUBBLES[1], '#d8402e', '#ffffff', 16.4, 13.2, 6.4, 'l'], [HA_BUBBLES[2], '#ffffff', INK, 15.4, 22.2, 2.4, 'l']].forEach(([t, c, tc, x, z, stem, tail], i) => add({ id: 'hab' + i, face: 6, x, z, ...pieceArt('hab' + i, bubbleWidth(t), 1.7 + stem, bubbleDraw(t, c, tc, stem, tail)), struts: [0], delay: 0.3 + i * 0.12, action: 'laugh' }));
  // 发布会：大屏幕和主讲人（角色立绘）
  add({ id: 'keynote', face: 10, x: 11.0, z: 10.8, ...pieceArt('keynote', KEYNOTE.w, KEYNOTE.h, drawKeynote), struts: [-4, 4], action: 'slide', delay: 0.05 });
  // 目录右页左下角：折叠屏手机。翻到这页时先立起来，再弹开成帐篷，屏幕亮起显示月历。点它，截图放大
  if (COPY.phone) {
    const P = COPY.phone, A = phoneArts(P, img.phone), fw = P.w || 9.2, fh = fw * 0.6;
    add({ id: 'phone', face: 2, x: P.x || 6.0, z: P.z || 24.2, front: A.off, back: A.off, alt: A.on, wcm: fw, hcm: fh, padcm: 0, phone: { T: 0.24, lean: 0.4, dot: A.dot }, struts: [], yaw: 0.14, action: 'phone', delay: 0.15 });
  }
  // 人物的尺度：主讲人 13 厘米高（大约半页），另一个人按 0.93 倍，书里所有人物都按这个比例
  const PERSON_CM = 13.0;
  // 打包版没有原图，宽高从打包时记下的 __DIMS 里取
  const DIMS = (typeof window !== 'undefined' && window.__DIMS) || {}, dim = (im, key) => (im ? [im.width, im.height] : DIMS[key]);
  const pd = dim(img.presenter, 'presenter');
  if (pd) {
    const kh = PERSON_CM, kw = kh * pd[0] / pd[1];
    add({ id: 'presenter', face: 10, x: 3.0, z: 18.4, ...pieceArt('presenter', kw, kh, (g, w, h) => g.drawImage(img.presenter, 0, 0, w, h), { border: 9 }), struts: [-0.9, 0.9], action: 'slide', delay: 0.25 });
  }
  // 许愿页：人站在蛋糕右边稍靠后，按住蛋糕时闭眼许愿，吹灭后笑着挥手，点她会挥手
  const wd = dim(img.wisher && img.wisher.stand, 'wisher');
  if (wd) {
    const W = img.wisher || {}, wh = PERSON_CM * 0.93, ww = wh * wd[0] / wd[1], poses = {};
    for (const k of ['stand', 'wish', 'happy', 'wave']) if (W[k] || DIMS.wisher) poses[k] = pieceArt('wisher_' + k, ww, wh, (g, w, h) => g.drawImage(W[k], 0, 0, w, h), { border: 9 }).front;
    add({ id: 'wisher', face: 12, x: 16.0, z: 18.6, ...pieceArt('wisher_stand', ww, wh, (g, w, h) => g.drawImage(W.stand, 0, 0, w, h), { border: 9 }), poses, struts: [-1, 1], action: 'wave', delay: 0.2 });
  }
  return P;
}

// 贴上去的东西：照片用胶带粘着，可以伸出页边。hinge = 胶带中线离上边多少厘米（点一下照片，从这条线掀起来）
const SPC = 80; // 照片每厘米多少像素
function photoCrop(img, sx, sy, sw, sh) { const c = cv(sw, sh); c.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh); return c; }
function photoCard(key, img, crop, { w, h, pad, padB, tapeKind, tapeSeed, tapeRot = -0.06 }) {
  const m = 0.7, W = w + m * 2, H = h + m * 2;
  const canvas = art(key, W * SPC, H * SPC, (g) => {
    g.save(); g.translate(m * SPC, m * SPC);
    g.fillStyle = '#fbf9f4'; g.fillRect(0, 0, w * SPC, h * SPC);
    if (img) { const pw = (w - pad * 2) * SPC, ph = (h - pad - padB) * SPC; g.drawImage(photoCrop(img, ...crop), pad * SPC, pad * SPC, pw, ph); g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 2; g.strokeRect(pad * SPC, pad * SPC, pw, ph); }
    grain(g, w * SPC, h * SPC, 0.05); g.strokeStyle = 'rgba(120,100,80,0.25)'; g.lineWidth = 1.5; g.strokeRect(0.75, 0.75, w * SPC - 1.5, h * SPC - 1.5);
    g.restore();
    tape(g, W * SPC / 2 - 1.7 * SPC, (m - 0.45) * SPC, 3.4 * SPC, 1.0 * SPC, tapeRot, tapeKind, tapeSeed);
  });
  return { w: W, h: H, canvas, hinge: m };
}
function tapeStrip(key, kind, w, h, seed) {
  const m = 0.15;
  return { w: w + m * 2, h: h + m * 2, hinge: null, tape: true, canvas: art(key, (w + m * 2) * SPC * 0.6, (h + m * 2) * SPC * 0.6, (g, cw, ch) => tape(g, m * SPC * 0.6, m * SPC * 0.6, w * SPC * 0.6, h * SPC * 0.6, 0, kind, seed)) };
}
export function buildStuck(img) {
  const P = img.photo; // 1200 × 1600 的原图
  return [
    // 开头页右上：一张拍立得，伸出上边
    { id: 'polaroid', face: 2, x: 14.3, z: 2.0, rot: 0.08, ...photoCard('stuck:polaroid', P, B.photoCrops.polaroid, { w: 5.4, h: 6.6, pad: 0.35, padB: 1.35, tapeKind: 'gingham', tapeSeed: 21 }) },
    // 参数表页左下：一张小特写，伸出左边
    { id: 'detail', face: 7, x: 1.3, z: 22.4, rot: -0.07, ...photoCard('stuck:detail', P, B.photoCrops.detail, { w: 4.8, h: 3.9, pad: 0.25, padB: 0.25, tapeKind: '#ffd36a', tapeSeed: 22, tapeRot: 0.05 }) },
    // 两条没裁的纸胶带头
    { id: 'tapeA', face: 4, x: 15.9, z: 0.3, rot: -0.95, ...tapeStrip('stuck:tapeA', '#a9d8c0', 4.6, 1.25, 23) },
    { id: 'tapeB', face: 13, x: CV === 5 ? 2.0 : 0.7, z: CV === 5 ? 24.6 : 25.0, rot: -0.2, ...tapeStrip('stuck:tapeB', '#f2b8c6', 4.4, 1.2, 24) },
  ];
}
// 书签带的纹理：竖着的细棱，尾巴剪成燕尾
export function ribbonArt() {
  return art('ribbon', 48, 1024, (g, w, h) => {
    g.fillStyle = '#ad3442'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 3) { g.fillStyle = x % 6 ? 'rgba(255,220,220,0.10)' : 'rgba(60,0,10,0.16)'; g.fillRect(x, 0, 1, h); }
    g.fillStyle = 'rgba(70,0,15,0.35)'; g.fillRect(0, 0, 3, h); g.fillRect(w - 3, 0, 3, h);
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(0, -1); g.lineTo(w, -1); g.lineTo(w / 2, 34); g.closePath(); g.fill();
  });
}

// 平贴在页上的东西（盖章、蜡烛灭后出现的字）
export function buildDecals() {
  return [
    { id: 'wished', face: 11, x: 6.0, z: 15.6, w: 9, h: 4.4, canvas: art('decal:wished', 9 * PPC, 4.4 * PPC, (g, w, h) => txt(g, COPY.wished, 4, 0.9 * PPC, { size: 0.95 * PPC, font: FONT.hand, color: INK, lh: 1.5 })) },
    { id: 'stamp', face: 3, x: 14.6, z: 21.6, w: 5, h: 5, rot: -0.15, canvas: art('decal:stamp', 5 * PPC, 5 * PPC, (g, w, h) => sealStamp(g, PG.screen.stamp, w / 2, h / 2, w * 0.82, 0, 0.92)) },
  ];
}
export function tabArt(t) {
  return art('tab' + t.label, 96, 160, (g, w, h) => { g.fillStyle = t.color; rr(g, 0, 0, w, h, 14); g.fill(); grain(g, w, h, 0.1); txt(g, t.label, w * 0.62, h * 0.62, { size: 54, font: FONT.serifEn, color: '#3a3330', align: 'center' }); });
}
