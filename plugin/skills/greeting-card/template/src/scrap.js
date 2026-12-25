// 手帐拼贴：封面上缝的、贴的、盖的，和夹在书页里、从三边露出来的东西。
// 夹的东西每一件都登记在某一张真实的纸上（TUCKS 第一项就是第几张），那张纸翻到哪边，它就跟到哪边。
// 颜色、贴纸、枝叶按主题走，写在 themes/index.js 每套主题的 cover.wear 里。照片、名字、日期用这本书自己的。
import * as THREE from 'three';
import * as C from './content.js';
import B from '../content/book.js';

const PX = 52, SHEET = 2048, PAD = 5, EN = B.lang === 'en';
const rand = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const WEAR = C.TH.cover.wear;

// ---------------------------------------------------------------- 画：所有的小东西画在一张大图上，只占一份显存、一次绘制
const cover = (g, im, x, y, w, h, crop = null, z = 1) => { const [sx, sy, sw, sh] = crop || [0, 0, im.width, im.height], k = Math.max(w / sw, h / sh) * z, cw = w / k, ch = h / k; g.drawImage(im, sx + (sw - cw) / 2, sy + (sh - ch) / 2, cw, ch, x, y, w, h); };
const inside = (g, im, x, y, w, h) => { const k = Math.min(w / im.width, h / im.height); g.drawImage(im, x + (w - im.width * k) / 2, y + (h - im.height * k) / 2, im.width * k, im.height * k); };
// 洗出来的照片：白边，下面宽一点，斜着一道反光
const print = (pick, { b = 0.3, bb = b, crop = null, z = 1, bg = '#e9e2d2' } = {}) => (g, w, h, img) => {
  const p = b * PX, ph = h - p - bb * PX; g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, w, h); g.fillStyle = bg; g.fillRect(p, p, w - 2 * p, ph);
  const im = pick(img); if (im) cover(g, im, p, p, w - 2 * p, ph, crop, z);
  const s = g.createLinearGradient(0, 0, w, h); s.addColorStop(0.3, 'rgba(255,255,255,0)'); s.addColorStop(0.5, 'rgba(255,255,255,.16)'); s.addColorStop(0.62, 'rgba(255,255,255,0)'); g.fillStyle = s; g.fillRect(p, p, w - 2 * p, ph);
};
const fitText = (g, s, max, size, font) => { g.font = font(size); const w = g.measureText(s).width; if (w > max) g.font = font(Math.floor(size * max / w)); };
const ticket = (tone, big, small) => (g, w, h) => {
  g.fillStyle = tone; g.fillRect(0, 0, w, h); C.grain(g, w, h, 0.12); g.strokeStyle = 'rgba(70,30,20,.75)'; g.lineWidth = 2.5; g.strokeRect(18, 11, w - 36, h - 22); g.setLineDash([5, 6]); g.beginPath(); g.moveTo(w * 0.76, 11); g.lineTo(w * 0.76, h - 11); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#4a2018'; g.textAlign = 'center'; fitText(g, big, w * 0.6, 40, (s) => `700 ${s}px ${C.FONT.serifEn}`); g.fillText(big, w * 0.4, h * 0.5); fitText(g, small, w * 0.6, 20, (s) => `600 ${s}px ${C.FONT.serifEn}`); g.fillText(small, w * 0.4, h * 0.74);
  g.save(); g.translate(w * 0.88, h / 2); g.rotate(-Math.PI / 2); g.font = `700 20px ${C.FONT.mono}`; g.fillText('No. 0025', 0, 7); g.restore();
  g.globalCompositeOperation = 'destination-out'; for (const y of [0, h]) { g.beginPath(); g.arc(w * 0.76, y, 10, 0, 7); g.fill(); } for (let y = 9; y < h; y += 19) for (const x of [0, w]) { g.beginPath(); g.arc(x, y, 5.5, 0, 7); g.fill(); }
};
const film = (g, w, h, img) => {
  g.fillStyle = '#1b1613'; g.fillRect(0, 0, w, h); const n = 4, cr = B.photoCrops || {}, fw = w / n;
  for (let i = 0; i < n; i++) { const x = i * fw + 6, y = 24, a = fw - 12, b = h - 48; g.fillStyle = '#d8cbb4'; g.fillRect(x, y, a, b); if (img.photo) cover(g, img.photo, x, y, a, b, i % 2 ? cr.detail : cr.polaroid, 1 + (i % 3) * 0.25); g.fillStyle = 'rgba(160,90,20,.2)'; g.fillRect(x, y, a, b); }
  g.globalCompositeOperation = 'destination-out'; for (let x = 6; x < w; x += 19) for (const y of [6, h - 16]) { g.beginPath(); g.roundRect(x, y, 10, 10, 2.5); g.fill(); }
};
const tag = (back) => (g, w, h) => { // 剪了角的不能直接左右翻，背面另画一张：形状镜像，字是正的
  if (back) { g.translate(w, 0); g.scale(-1, 1); }
  g.beginPath(); g.moveTo(0, 0); g.lineTo(w - 48, 0); g.lineTo(w, 45); g.lineTo(w, h - 45); g.lineTo(w - 48, h); g.lineTo(0, h); g.closePath(); g.clip(); g.fillStyle = '#c69a63'; g.fillRect(0, 0, w, h); C.grain(g, w, h, 0.22);
  g.strokeStyle = WEAR.seal; g.lineWidth = 8; g.beginPath(); g.arc(w - 42, h / 2, 16, 0, 7); g.stroke();
  g.fillStyle = '#3c2616'; g.textAlign = 'center'; const cn = /[\u4e00-\u9fff]/.test(B.cover.name); fitText(g, B.cover.name, w * 0.62, 54, (s) => `${cn ? '' : 'italic '}600 ${s}px ${cn ? C.FONT.serif : C.FONT.serifEn}`); if (back) { g.save(); g.translate(w, 0); g.scale(-1, 1); } g.fillText(B.cover.name, w * (back ? 0.59 : 0.41), h * 0.6); if (back) g.restore();
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(w - 42, h / 2, 11, 0, 7); g.fill();
};
const mail = (g, w, h, img) => {
  g.fillStyle = '#f7f1e2'; g.fillRect(0, 0, w, h); const q = 16, st = 26, tone = [WEAR.seal, '#2f5a9c'];
  for (let i = -1; i < w / st + 1; i++) { g.fillStyle = tone[i & 1]; for (const y of [0, h - q]) { g.beginPath(); g.moveTo(i * st + 10, y); g.lineTo(i * st + 26, y); g.lineTo(i * st + 16, y + q); g.lineTo(i * st, y + q); g.fill(); } for (const x of [0, w - q]) { g.beginPath(); g.moveTo(x, i * st + 10); g.lineTo(x + q, i * st); g.lineTo(x + q, i * st + 16); g.lineTo(x, i * st + 26); g.fill(); } }
  C.grain(g, w, h, 0.07); g.fillStyle = '#d7e4ee'; g.fillRect(w - 104, 32, 70, 84); if (img.wear?.[0]) inside(g, img.wear[0], w - 98, 38, 58, 72); g.strokeStyle = 'rgba(40,40,60,.55)'; g.lineWidth = 2.5; for (const r of [28, 36]) { g.beginPath(); g.arc(w - 120, 104, r, 0, 7); g.stroke(); }
  g.lineWidth = 2; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(w * 0.42, h * 0.62 + i * 24); g.lineTo(w - 40, h * 0.62 + i * 24); g.stroke(); }
};
const music = (g, w, h) => {
  const R = rand(5); g.fillStyle = '#efe2c4'; g.fillRect(0, 0, w, h); C.grain(g, w, h, 0.12); g.strokeStyle = 'rgba(50,35,25,.75)';
  for (let s = 0; s < 6; s++) { const y0 = 36 + s * 64; g.lineWidth = 1.3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(14, y0 + i * 7.4); g.lineTo(w - 14, y0 + i * 7.4); g.stroke(); } for (let i = 0; i < 10; i++) { const x = 34 + i * 27, y = y0 + Math.floor(R() * 8) * 3.7; g.fillStyle = '#32231a'; g.beginPath(); g.ellipse(x, y, 5.6, 4, -0.4, 0, 7); g.fill(); g.lineWidth = 2; g.beginPath(); g.moveTo(x + 5, y); g.lineTo(x + 5, y - 22); g.stroke(); } }
};
const receipt = (g, w, h) => {
  const R = rand(9); g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a3836'; g.font = `700 18px ${C.FONT.mono}`; g.textAlign = 'center'; g.fillText(EN ? 'CORNER SHOP' : '街 角 小 店', w / 2, 38); g.font = `14px ${C.FONT.mono}`;
  (EN ? [['COCOA', 2], ['CANDLES', 8], ['CAKE', 1], ['RIBBON', 1], ['CARDS', 1]] : [['热可可', 2], ['蜡烛', 8], ['蛋糕', 1], ['缎带', 1], ['卡片', 1]]).forEach(([a, n], i) => { g.textAlign = 'left'; g.fillText(a, 20, 78 + i * 25); g.textAlign = 'right'; g.fillText(n, w - 20, 78 + i * 25); });
  g.textAlign = 'center'; g.fillText('- - - - - - - -', w / 2, 210); g.fillText(EN ? 'THANK YOU' : '谢谢光临', w / 2, 240); for (let x = 20; x < w - 20; x += 4) g.fillRect(x, h - 96, R() < 0.5 ? 1.5 : 3, 60);
};
const weave = (g, w, h) => { for (let i = 0; i < Math.max(w, h); i += 3) { g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(i, 0, 1, h); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, i, w, 1); } };
// 格子布，边上剪成锯齿
const swatch = (c1, c2, u = 20) => (g, w, h) => {
  g.fillStyle = c1; g.fillRect(0, 0, w, h); g.fillStyle = c2; g.globalAlpha = 0.5; for (let i = 0; i < w; i += u * 2) { g.fillRect(i, 0, u, h); g.fillRect(0, i, w, u); } g.globalAlpha = 1; weave(g, w, h);
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < w; i += 14) for (const [a, b, dx, dy] of [[i, 0, 0, 1], [i, h, 0, -1], [0, i, 1, 0], [w, i, -1, 0]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(a + (dy ? 14 : 0), b + (dy ? 0 : 14)); g.lineTo(a + (dy ? 7 : dx * 8), b + (dy ? dy * 8 : 7)); g.fill(); }
};
const lace = (g, w, h) => {
  g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h * 0.62); const s = 52; for (let x = s / 2; x < w; x += s) { g.beginPath(); g.arc(x, h * 0.6, s * 0.53, 0, Math.PI); g.fill(); } g.globalCompositeOperation = 'destination-out'; const dot = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  for (let x = s / 2; x < w; x += s) { for (let a = 0; a < 6; a++) dot(x + Math.cos(a * 1.047) * 11, h * 0.5 + Math.sin(a * 1.047) * 11, 4.8); dot(x, h * 0.5, 4); for (let k = 0; k < 7; k++) { const a = 0.25 + k * 0.44; dot(x + Math.cos(a) * 21, h * 0.6 + Math.sin(a) * 21, 2.6); } } for (let x = 6; x < w; x += 13) for (const y of [13, 28]) dot(x + (y > 20 ? 6.5 : 0), y, 4);
};
// 枝叶：pine 松枝配红果，leaf 圆叶枝
const sprig = (g, w, h) => {
  const R = rand(31), pick = (a) => a[Math.floor(R() * a.length)], [kind, tones, berry] = WEAR.sprig; g.lineCap = 'round';
  const stem = (x, y, a, L, lw) => { g.strokeStyle = '#6b4a30'; g.lineWidth = lw; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); };
  const branch = (x, y, a, L, deep) => {
    const n = Math.floor(L / (kind === 'pine' ? 4 : 17)); if (kind !== 'pine') stem(x, y, a, L, deep ? 4 : 3);
    for (let i = 1; i < n; i++) { const t = i / n, px = x + Math.cos(a) * L * t, py = y + Math.sin(a) * L * t; for (const s of [-1, 1]) { const b = a + s * (0.5 + R() * 0.45);
      if (kind === 'pine') { const l = (19 + R() * 14) * (1 - t * 0.45); g.strokeStyle = pick(tones); g.lineWidth = 2.2; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(b) * l, py + Math.sin(b) * l); g.stroke(); }
      else { const r = 15 * (1 - t * 0.4); g.save(); g.translate(px, py); g.rotate(b); g.fillStyle = pick(tones); g.beginPath(); g.ellipse(r * 1.25, 0, r * 1.25, r * 0.72, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(2, 0); g.lineTo(r * 2.1, 0); g.stroke(); g.restore(); } }
      if (deep && i % (kind === 'pine' ? 13 : 5) === (kind === 'pine' ? 8 : 3)) branch(px, py, a + (i % 2 ? 0.7 : -0.7), L * 0.4, 0); }
    if (kind === 'pine') stem(x, y, a, L, deep ? 5 : 3.4); };
  branch(5, h / 2, 0, w - 40, 1); for (const [x, y] of [[0.36, 0.5], [0.42, 0.58], [0.39, 0.66]]) { const X = x * w, Y = y * h, q = g.createRadialGradient(X - 3, Y - 4, 1, X, Y, 11); q.addColorStop(0, '#fff'); q.addColorStop(0.25, berry); q.addColorStop(1, berry); g.fillStyle = q; g.beginPath(); g.arc(X, Y, 10, 0, 7); g.fill(); }
};
// 模切贴纸：主题自带的三张小画，四周留一圈白边
const diecut = (k) => (g, w, h, img) => { const im = img.wear?.[k]; if (!im) return; const c = C.cv(w, h), q = c.getContext('2d'); inside(q, im, 14, 14, w - 28, h - 28); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#fffdf7'; q.fillRect(0, 0, w, h); for (let i = 0; i < 24; i++) g.drawImage(c, Math.cos(i * 0.262) * 8, Math.sin(i * 0.262) * 8); inside(g, im, 14, 14, w - 28, h - 28); };
const note = (bg, ink, text) => (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); C.grain(g, w, h, 0.09); g.strokeStyle = ink; g.lineWidth = 2.4; g.strokeRect(15, 15, w - 30, h - 30); g.fillStyle = ink; g.textAlign = 'center'; const L = text.split('|'); L.forEach((s, i) => { fitText(g, s, w - 60, 40, (z) => `600 ${z}px ${C.FONT.hand}`); g.fillText(s, w / 2, h - 40 - (L.length - 1 - i) * 46); }); };

const crops = B.photoCrops || {}, [chA, chB] = WEAR.check, day = String(B.cover.vol).split('·').pop().trim();
// 名字: [宽, 高（厘米）, 怎么画, 背面是不是照原样再印一遍，写名字就是背面用哪一件]。剪了形状的不能左右翻，背面就透着看
const ART = {
  photoA: [6.2, 7.6, print((m) => m.photo, { b: 0.35, bb: 1.35, crop: crops.polaroid }), 1], photoB: [5.4, 6.6, print((m) => m.photo, { b: 0.22, crop: crops.detail, z: 1.1 }), 1], photoC: [6.4, 4.8, print((m) => m.photo, { b: 0.22, crop: crops.detail }), 1],
  gift: [6, 5, print((m) => m.gift, { b: 0.25, bg: '#8d6b4d' }), 1], cake: [6.4, 5.2, print((m) => m.cake, { b: 0.25, bg: '#f0c9b4' }), 1],
  ticket: [6.4, 2.9, ticket('#eec28a', 'ADMIT ONE', String(B.cover.script).toUpperCase()), 1], stub: [6.4, 2.9, ticket('#e7a7a0', day, 'ROW 5 · SEAT 2'), 1],
  film: [9, 2.4, film, 1], tag: [6.6, 3.2, tag(false), 'tagBack'], tagBack: [6.6, 3.2, tag(true)], mail: [8, 5, mail, 1], music: [6, 8, music, 1], receipt: [3.6, 7.6, receipt, 1],
  clothA: [4.6, 4.6, swatch('#fbf3e6', chA), 1], clothB: [4.6, 4.6, swatch('#eef0e6', chB, 14), 1], lace: [10, 3.4, lace, 1], sprig: [8, 4.6, sprig],
  s0: [4.4, 4.4, diecut(0)], s1: [4.4, 4.4, diecut(1)], s2: [4.4, 4.4, diecut(2)], cardA: [5.4, 7.4, note(chA, '#fbe9c4', EN ? 'open|me' : '拆开|看看'), 1], cardB: [5.4, 7.4, note('#f4ead6', '#8a2f28', B.cover.name), 1],
};
// 排进大图：从高到矮一行一行放。尺寸都是定的，打包版不用重画也知道每件在哪
const PLACE = (() => { const at = {}; let x = 0, y = 0, row = 0; for (const [k, [w, h]] of Object.entries(ART).sort((a, b) => b[1][1] - a[1][1])) { const a = Math.ceil(w * PX), b = Math.ceil(h * PX); if (x + a + PAD * 2 > SHEET) { x = 0; y += row; row = 0; } at[k] = [x + PAD, y + PAD, a, b]; x += a + PAD * 2; row = Math.max(row, b + PAD * 2); } at.H = y + row; return at; })();
export const scrapArt = (img) => C.art('scrap', SHEET, PLACE.H, (g) => { for (const k in ART) { const [x, y, w, h] = PLACE[k], c = C.cv(w, h); ART[k][2](c.getContext('2d'), w, h, img); g.drawImage(c, x, y); } });

// ---------------------------------------------------------------- 夹在哪：[第几张纸, 哪一边, 哪一件, 沿着那条边的位置, 露出多少, 歪多少, 转几个直角]
// 位置从页中心量，厘米。右边避开索引标签：标签以下的地方谁都能放，标签以上只放在比它靠下的那几张上
export const TUCKS = [
  [1, 'r', 'photoA', 10.2, 3.3, -0.12], [1, 'b', 'stub', 12.9, 2.9, 0.12, 1], [1, 'b', 'clothA', 6.6, 1.8, 0.32], [1, 't', 's0', 5.4, 2.3, 0.1],
  [2, 'r', 'tag', 10.9, 3.9, 0.24], [2, 'b', 'cardB', 9.6, 2.5, -0.1], [2, 't', 'photoB', 9.6, 2.7, 0.08],
  [3, 'r', 'ticket', -9.9, 3.1, 0.07], [3, 'r', 'gift', 11.6, 2.5, -0.16], [3, 'b', 'receipt', 6.6, 3.7, 0.09], [3, 'b', 's1', 15.8, 2.2, -0.18], [3, 't', 'stub', 13.2, 2.4, -0.08, 1],
  [4, 'r', 'photoB', -8.1, 2.7, -0.09], [4, 'r', 'clothB', 12.0, 2.2, 0.3], [4, 'b', 'photoC', 13.4, 2.6, 0.12], [4, 't', 'music', 6.6, 2.8, -0.06],
  [5, 'r', 'sprig', -4.4, 3.6, 0.14], [5, 'r', 'lace', 11.2, 2.3, 0.05], [5, 'b', 'film', 17.0, 3.3, -0.12, 1], [5, 'b', 'lace', 9.4, 1.7, 0.03], [5, 't', 's2', 15.9, 2.4, 0.14],
  [6, 'r', 'mail', -10.6, 2.4, -0.05], [6, 'r', 'cake', -0.6, 2.7, 0.12], [6, 'r', 'film', 2.4, 3.5, -0.16], [6, 'r', 'music', 9.6, 2.8, -0.1], [6, 'b', 'photoA', 12.2, 2.5, -0.1], [6, 'b', 'mail', 7.4, 2.0, 0.06], [6, 't', 'cardA', 10.6, 2.9, -0.07],
];
const TUCK_IN = 0.4, NU = 9, NV = 4; // 压在页里 0.4 厘米，再多就盖住页边的字；一件分成多少格来弯

// 大图上的一块，铺成网格。at(u, v) 给出每个点在哪；[u0,u1]×[v0,v1] 是露出来、要画的那一部分
function patch(out, k, turn, [u0, u1, v0, v1], nu, nv, shade = 1) {
  const H = PLACE.H, base = out.uv.length / 2, flip = ART[k][3], uvOf = (u, v, [ax, ay, aw, ah] = PLACE[k]) => { const [s, t] = turn === 1 ? [v, 1 - u] : turn === 3 ? [1 - v, u] : turn === 2 ? [1 - u, 1 - v] : [u, v]; return [(ax + 1 + s * (aw - 2)) / SHEET, 1 - (ay + 1 + t * (ah - 2)) / H]; };
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = u0 + (u1 - u0) * i / nu, v = v0 + (v1 - v0) * j / nv, [a, b] = uvOf(u, v), [c, d] = flip ? uvOf(1 - u, v, PLACE[flip] || PLACE[k]) : [a, b]; out.uv.push(a, b); out.back.push(c, d); out.col.push(shade, shade * 0.985, shade * 0.95); if (i < nu && j < nv) { const o = base + j * (nu + 1) + i; out.idx.push(o, o + nu + 1, o + 1, o + 1, o + nu + 1, o + nu + 2); } }
  return base;
}
const bag = () => ({ uv: [], back: [], col: [], idx: [], pos: [] });
function meshOf(o, mat) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.pos.length ? o.pos : new Float32Array(o.uv.length / 2 * 3), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(o.uv, 2)); g.setAttribute('uvBack', new THREE.Float32BufferAttribute(o.back, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.col, 3)); g.setIndex(o.idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
}

export function buildScrap({ root, leaves, leafPoint, texOf, img, W, D, TH2 }) {
  const mat = new THREE.MeshLambertMaterial({ map: texOf(scrapArt(img), false, 0), alphaTest: 0.5, side: THREE.DoubleSide, vertexColors: true });
  mat.onBeforeCompile = (sh) => { // 背面：票根、照片再印一遍，字是正的；剪了形状的透着看
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 uvBack; varying vec2 vBack;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvBack = uvBack;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vBack;').replace('#include <map_fragment>', 'diffuseColor *= texture2D( map, gl_FrontFacing ? vMapUv : vBack );');
  };

  // ------------------------------------------------------------ 夹在每张纸上的
  // 合着的时候露在外面；翻开时收进页里，每边只留一两件露一角，别的完全收进去
  const P = new THREE.Vector3(), Nn = new THREE.Vector3(), sheets = [], PEEK = [1.15, -0.2, 0.6, -0.2], lerp = (a, b, t) => a + (b - a) * t;
  function build(L, list, t) {
    const o = bag(), pts = [];
    list.forEach(([, side, k, at, out0, rot0, turn = 0], n) => {
      const IN = lerp(TUCK_IN, 0, t), out = Math.max(-IN + 0.001, lerp(out0, PEEK[(n + L.i) % 4], t)), rot = rot0 * (1 + 1.5 * t);
      const [w, h] = turn % 2 ? [ART[k][1], ART[k][0]] : ART[k], r = side === 'r', x0 = r ? W + out - w : at - w / 2, z0 = r ? at - h / 2 : side === 'b' ? D / 2 + out - h : -D / 2 - out;
      const u0 = r ? Math.max(0, (w - out - IN) / w) : 0, v0 = side === 'b' ? Math.max(0, (h - out - IN) / h) : 0, v1 = side === 't' ? Math.min(1, (out + IN) / h) : 1, nu = r ? NU : NV, nv = r ? NV : NU, c = Math.cos(rot), s = Math.sin(rot), px = r ? W : at, pz = r ? at : side === 'b' ? D / 2 : -D / 2;
      patch(o, k, turn, [u0, 1, v0, v1], nu, nv);
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const x = x0 + (u0 + (1 - u0) * i / nu) * w - px, z = z0 + (v0 + (v1 - v0) * j / nv) * h - pz, X0 = px + x * c - z * s, Z0 = pz + x * s + z * c, X = r ? Math.max(X0, W - IN - 0.4 * (1 - t)) : X0, Z = side === 'b' ? Math.max(Z0, D / 2 - IN - 0.4 * (1 - t)) : side === 't' ? Math.min(Z0, -D / 2 + IN + 0.4 * (1 - t)) : Z0; pts.push([X, Z / (D / 2), Math.max(0, r ? X - W : Math.abs(Z) - D / 2), 0.015 + n * 0.012]); }
    });
    return [o, pts];
  }
  for (const L of leaves) {
    const list = TUCKS.filter((t) => t[0] === L.i); if (L.cover || !list.length) continue; const [o, pts] = build(L, list, 0);
    const m = meshOf(o, mat); m.name = 'scrap' + L.i; m.frustumCulled = false; root.add(m); sheets.push({ L, m, pts, list, t: 0 });
  }
  // 露在外面的部分往下垂，垂到桌面为止
  function place(o, t) {
    const moved = Math.abs(t - o.t) > 0.004 || (t !== o.t && (t === 0 || t === 1)); if (o.done && !o.L.dirty && !moved) return; o.done = true;
    if (moved) { const [b, pts] = build(o.L, o.list, t), A = o.m.geometry.attributes; o.t = t; o.pts = pts; A.uv.array.set(b.uv); A.uvBack.array.set(b.back); A.uv.needsUpdate = A.uvBack.needsUpdate = true; }
    const { L, m, pts } = o, a = m.geometry.attributes.position.array;
    pts.forEach(([x, zr, over, up], q) => { leafPoint(L, x, zr, P, Nn); P.addScaledVector(Nn, TH2 + up); a[q * 3] = P.x; a[q * 3 + 1] = Math.max(0.05 + up + (7 - L.i) * 0.006, P.y - 0.05 * over * over); a[q * 3 + 2] = P.z; });
    m.geometry.attributes.position.needsUpdate = true; m.geometry.computeVertexNormals();
  }

  return { sheets, mat, update(open = 0) { for (const o of sheets) place(o, open); } };
}
