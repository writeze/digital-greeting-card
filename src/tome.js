// 旧魔法书的书封：封面、书脊、铜包角共用一套做法。
// 先画两张灰度的高低图（软的管大起伏，细的管刻线），再按左上来的光算出明暗和磨损。金色只用在标题、那颗星和当天那一格。
import B from '../content/book.js';
import { cv } from './content.js';
import { fir } from './cover-art.js';
export const TW = 1024, TH_ = 1431, K = 1.5, SPINE_H = 236; // 书脊画布：横向是书的上到下，纵向是封面到封底
const rand = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647, cn = (s) => /[\u4e00-\u9fff]/.test(s), TAU = Math.PI * 2;
const SERIF = 'Baskerville, "Hoefler Text", "Iowan Old Style", "Palatino Linotype", Georgia, serif', SONG = '"Songti SC", "STSong", "Noto Serif CJK SC", "SimSun", serif';
export const BANDS = [0.115, 0.3, 0.5, 0.7, 0.885]; // 书脊上五道棱的位置（从上到下）
// 皮色：以后介绍页上让人自己挑。?leather=oxblood 可以先看
export const LEATHERS = { green: { base: [44, 58, 47], dark: [15, 21, 17], worn: [134, 96, 58] }, oxblood: { base: [88, 34, 28], dark: [30, 10, 8], worn: [156, 98, 62] }, navy: { base: [38, 48, 70], dark: [12, 16, 27], worn: [138, 112, 84] }, cream: { base: [206, 184, 146], dark: [134, 108, 72], worn: [236, 220, 190] }, brown: { base: [92, 60, 36], dark: [32, 18, 9], worn: [172, 124, 78] } };
const LEATHER = LEATHERS[new URLSearchParams(typeof location === 'undefined' ? '' : location.search).get('leather')] || LEATHERS.green;
// 预先存好的皮面：内置那本书的封面、书脊、铜角、皮子都已经画成图片（tools/skin.mjs 生成），开机不用现算。改了字或换了皮色就现画
export const PRE = {}, SKIN = ['face', 'mask', 'spine', 'smask', 'brass', 'hide'], skinSig = () => [B.cover.script, B.cover.name, B.cover.vol, LEATHER.base.join()].join('|');
const plain = new Map(); // 没有图案的一块皮：书壳里面、封底、桌上的旧书
export function leather(pal, w, h, seed = 5) { if (!pal && PRE.hide) return PRE.hide; const key = `${pal}|${w}|${h}`; if (plain.has(key)) return plain.get(key); const c = cv(w * K, h * K), g = c.getContext('2d'); g.scale(K, K); shade(g, w, h, { pal: LEATHERS[pal] || LEATHER, seed, soft: () => {}, fine: (q) => { q.strokeStyle = grayOf(0.14); q.lineWidth = 3; q.strokeRect(w * 0.06, w * 0.06, w * 0.88, h - w * 0.12); }, edge: (x, y) => Math.max(0, 1 - Math.min(x, y, w - x, h - y) / (w * 0.035)) * 0.85 }); plain.set(key, c); return c; }
const BRASS = { base: [142, 110, 62], dark: [50, 36, 20], worn: [214, 180, 116] };

function text(g, s, x, y, size, { sp = 0, max = 0, weight = 400, style = '' } = {}) {
  const font = cn(s) ? SONG : SERIF; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const set = (z, k = 1) => { g.font = `${style} ${weight} ${z}px ${font}`; g.letterSpacing = sp * k + 'px'; }; set(size); const w = g.measureText(s).width; if (max && w > max) set(size * max / w, max / w); g.fillText(s, x + sp / 2, y); g.letterSpacing = '0px';
}
// 皮子的颗粒：一粒一粒鼓起来，中间是细沟
let pebble = null;
function pebbles() {
  if (pebble) return pebble; const N = 512, C = 9, n = Math.floor(N / C), R = rand(97), P = new Float32Array(n * n * 2), H = new Float32Array(N * N); for (let i = 0; i < P.length; i++) P[i] = 0.12 + R() * 0.76; const c = N / n;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / c, v = y / c, i = u | 0, j = v | 0; let a = 9, b = 9; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const I = (i + p + n) % n, J = (j + q + n) % n, k = (J * n + I) * 2, dx = i + p + P[k] - u, dy = j + q + P[k + 1] - v, d = dx * dx + dy * dy; if (d < a) { b = a; a = d; } else if (d < b) b = d; } H[y * N + x] = Math.min(1, (Math.sqrt(b) - Math.sqrt(a)) * 2.1); }
  return pebble = H;
}
// 大块的深浅不匀：几张小噪点放大叠起来
function clouds(w, h, seed, cells) { const c = cv(w, h), g = c.getContext('2d', { willReadFrequently: true }), R = rand(seed); g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); g.imageSmoothingQuality = 'high'; let a = 1; for (const s of cells) { const q = cv(Math.max(2, w / s), Math.max(2, h / s)), t = q.getContext('2d'), id = t.createImageData(q.width, q.height); for (let i = 0; i < id.data.length; i += 4) { id.data[i] = id.data[i + 1] = id.data[i + 2] = R() * 255; id.data[i + 3] = 255; } t.putImageData(id, 0, 0); g.globalAlpha = a; g.drawImage(q, 0, 0, w, h); a *= 0.55; } return g.getImageData(0, 0, w, h).data; }
const grey = (w, h, draw) => { const c = cv(w * K, h * K), g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#808080'; g.fillRect(0, 0, c.width, c.height); g.scale(K, K); draw(g); const d = g.getImageData(0, 0, c.width, c.height).data, H = new Float32Array(c.width * c.height); for (let i = 0; i < H.length; i++) H[i] = d[i * 4] / 255 - 0.5; return H; };
function blur(H, w, h, r, times = 2) { const T = new Float32Array(H.length), n = r * 2 + 1; for (let k = 0; k < times; k++) { for (let y = 0; y < h; y++) { let s = 0; const o = y * w; for (let x = -r; x <= r; x++) s += H[o + Math.min(w - 1, Math.max(0, x))]; for (let x = 0; x < w; x++) { T[o + x] = s / n; s += H[o + Math.min(w - 1, x + r + 1)] - H[o + Math.max(0, x - r)]; } } for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += T[Math.min(h - 1, Math.max(0, y)) * w + x]; for (let y = 0; y < h; y++) { H[y * w + x] = s / n; s += T[Math.min(h - 1, y + r + 1) * w + x] - T[Math.max(0, y - r) * w + x]; } } } return H; }
// edge(x, y)：离边多近（0 到 1），越近磨得越厉害
function shade(g, w, h, { soft, fine, pal, seed = 5, grain = 1, deep = 13, edge = () => 0, rub = 1 }) {
  const W = Math.ceil(w * K), H = Math.ceil(h * K), S = blur(grey(w, h, soft), W, H, 3), F = blur(grey(w, h, fine), W, H, 1), P = pebbles(), big = clouds(W, H, seed, [420, 150, 46]), sm = clouds(W, H, seed + 9, [30, 11, 4]), Z = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; Z[i] = S[i] * deep + F[i] * 5.2 + P[(y & 511) * 512 + (x & 511)] * 0.62 * grain * (1 - Math.min(0.75, Math.abs(F[i]) * 1.8)); }
  const id = g.createImageData(W, H), D = id.data, { base, dark, worn } = pal, lx = -0.5, ly = -0.62, lz = 0.6;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, dx = Z[y * W + Math.min(W - 1, x + 1)] - Z[y * W + Math.max(0, x - 1)], dy = Z[Math.min(H - 1, y + 1) * W + x] - Z[Math.max(0, y - 1) * W + x], nl = 1 / Math.sqrt(dx * dx * 0.42 + dy * dy * 0.42 + 1), nx = -dx * 0.65 * nl, ny = -dy * 0.65 * nl;
    const li = Math.max(0, nx * lx + ny * ly + nl * lz) / lz, hv = Math.max(0, nx * -0.27 + ny * -0.34 + nl * 0.9), sp = Math.pow(hv, 26) * 0.16, b = big[i * 4] / 255, q = sm[i * 4] / 255, s = S[i] * 2;
    const m = Math.max(0, Math.min(1, (edge(x / K, y / K) * 1.25 + Math.max(0, s) * 0.42 * rub + (b - 0.5) * 0.5 + (q - 0.5) * 0.95 + (P[(y & 511) * 512 + (x & 511)] - 0.5) * 0.12 - 0.42) * 2.1)) * rub, pit = Math.max(0, Math.min(1, -s * 0.75 + Math.max(0, -F[i]) * 1.5 + (0.52 - b) * 0.9)), l = 0.34 + 0.66 * li;
    for (let c = 0; c < 3; c++) { let v = base[c] * (0.86 + b * 0.3); v += (dark[c] - v) * pit * 0.8; v += (worn[c] - v) * m * 0.78; D[i * 4 + c] = v * l + sp * 190 * (0.5 + 0.5 * b); } D[i * 4 + 3] = 255;
  }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(id, 0, 0); g.restore();
}
// 旧金：先压进皮里，再缺掉一些。mk 是箔的遮罩
function gild(g, mk, w, h, run, seed) {
  const c = cv(w * K, h * K), q = c.getContext('2d'); q.scale(K, K); q.fillStyle = q.strokeStyle = '#fff'; run(q); const n = clouds(c.width, c.height, seed, [60, 16, 5]), id = q.getImageData(0, 0, c.width, c.height), R = rand(seed + 3); for (let i = 0; i < n.length; i += 4) { const a = id.data[i + 3]; if (!a) continue; const v = n[i] / 255; id.data[i + 3] = a * Math.max(0, Math.min(1, (v - 0.2) * 9)) * (0.9 + R() * 0.1); } q.setTransform(1, 0, 0, 1, 0, 0); q.putImageData(id, 0, 0);
  const p = cv(c.width, c.height), z = p.getContext('2d'), tint = (col) => { z.globalCompositeOperation = 'copy'; z.drawImage(c, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = col; z.fillRect(0, 0, c.width, c.height); }; const G = q.createLinearGradient(0, 0, c.width, c.height); [[0, '#c79a4c'], [0.3, '#e6c57f'], [0.5, '#f3dca2'], [0.7, '#d3a859'], [1, '#e2bf76']].forEach(([t, v]) => G.addColorStop(t, v));
  for (const [t, col, dy] of [[g, 'rgba(8,10,8,.75)', -1.4], [g, 'rgba(230,220,190,.16)', 1.4], [g, G, 0], [mk, '#ff0000', 0]]) { if (!t) continue; tint(col); t.save(); t.setTransform(1, 0, 0, 1, 0, 0); t.drawImage(p, 0, dy * K); t.restore(); }
}

const CX = 540, CY = 600, RO = 306, RI = 252; // 圆章
const day = () => Math.max(1, Math.min(31, +((B.cover.vol.split('·').pop().match(/\d+/) || [])[0] || 25)));
const star = (g, x, y, r, n = 8, inner = 0.34) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, k = i % 2 ? r * inner : i % 4 ? r * 0.56 : r; g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } g.closePath(); g.fill(); };
const shape = (g, P) => { g.beginPath(); P.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.fill(); };
const grayOf = (v) => { const k = Math.round(v * 255); return `rgb(${k},${k},${k})`; };
const DOTS = [[-150, -96], [-92, -150], [-38, -196], [104, -178], [160, -112], [186, -30], [-196, -14]], LINES = [[6, 0], [0, 1], [1, 2], [3, 4], [4, 5]];
function trees() { const R = rand(12); return [[CX, CY + 176, 236, 356, 11, 0.98], [CX - 128, CY + 186, 104, 176, 7, 0.78], [CX + 132, CY + 182, 112, 196, 7, 0.78], [CX - 196, CY + 170, 70, 108, 5, 0.7], [CX + 200, CY + 168, 72, 116, 5, 0.7]].map(([x, y, w, h, n, v]) => ({ x, y, w, h, v, P: fir(x, y, w, h, n, R) })); }
const inField = (g, f) => { g.save(); g.beginPath(); g.arc(CX, CY, RI, 0, TAU); g.clip(); f(); g.restore(); };
export function paintTome(g, mk) {
  const T = trees(), N = day(), at = (i, r) => { const a = -Math.PI / 2 + (i / N) * TAU; return [CX + Math.cos(a) * r, CY + Math.sin(a) * r, a]; }, X0 = 92, X1 = TW - 50, Y0 = 52, Y1 = TH_ - 52;
  const soft = (q) => {
    q.fillStyle = grayOf(0.12); q.fillRect(34, 0, 17, TH_); // 靠书脊的那道沟
    for (const b of BANDS) { const y = b * TH_; q.fillStyle = grayOf(0.86); q.beginPath(); q.moveTo(-10, y - 17); q.lineTo(120, y - 12); q.quadraticCurveTo(168, y - 8, 196, y); q.quadraticCurveTo(168, y + 8, 120, y + 12); q.lineTo(-10, y + 17); q.closePath(); q.fill(); } // 书脊的棱延到封面上，收成尖
    q.fillStyle = grayOf(0.8); q.beginPath(); q.arc(CX, CY, RO + 14, 0, TAU); q.fill(); q.fillStyle = grayOf(0.6); q.beginPath(); q.arc(CX, CY, RO, 0, TAU); q.fill(); q.fillStyle = grayOf(0.8); q.beginPath(); q.arc(CX, CY, RI + 12, 0, TAU); q.fill(); q.fillStyle = grayOf(0.2); q.beginPath(); q.arc(CX, CY, RI, 0, TAU); q.fill();
    inField(q, () => { q.fillStyle = grayOf(0.42); q.beginPath(); q.moveTo(CX - 300, CY + 168); q.bezierCurveTo(CX - 120, CY + 120, CX + 90, CY + 190, CX + 300, CY + 140); q.lineTo(CX + 300, CY + 320); q.lineTo(CX - 300, CY + 320); q.fill(); for (const t of T.slice(1)) { q.fillStyle = grayOf(t.v - 0.1); shape(q, t.P); } q.fillStyle = grayOf(0.94); shape(q, T[0].P); });
  };
  const fine = (q) => {
    const line = (v, w) => { q.strokeStyle = q.fillStyle = grayOf(v); q.lineWidth = w; };
    line(0.08, 5); q.strokeRect(X0, Y0, X1 - X0, Y1 - Y0); line(0.2, 2); q.strokeRect(X0 + 15, Y0 + 15, X1 - X0 - 30, Y1 - Y0 - 30);
    inField(q, () => { for (const t of T) { line(0.16, t.h > 300 ? 2.6 : 1.8); const n = Math.round(t.h / 15); for (let i = 1; i < n; i++) { const f = i / n, y = t.y - t.h * f * 0.96, hw = t.w * 0.36 * (1 - f); for (const s of [-1, 1]) { q.beginPath(); q.moveTo(t.x, y - 7); q.quadraticCurveTo(t.x + s * hw * 0.5, y, t.x + s * hw, y + 10 - (i % 2) * 5); q.stroke(); } } }
      line(0.86, 1.6); for (const [a, b] of LINES) { q.beginPath(); q.moveTo(CX + DOTS[a][0], CY + DOTS[a][1]); q.lineTo(CX + DOTS[b][0], CY + DOTS[b][1]); q.stroke(); } line(0.98, 1); for (const [x, y] of DOTS) star(q, CX + x, CY + y, 11, 4, 0.3);
      line(0.2, 2); for (let k = 0; k < 4; k++) { q.beginPath(); q.moveTo(CX - 260, CY + 192 + k * 17); q.bezierCurveTo(CX - 100, CY + 168 + k * 17, CX + 90, CY + 214 + k * 15, CX + 260, CY + 178 + k * 17); q.stroke(); } });
    for (let i = 1; i <= N; i++) { const [x0, y0] = at(i, RI + 18), [x1, y1] = at(i, RO - (i % 5 ? 14 : 4)); line(0.04, i % 5 ? 3 : 5); q.beginPath(); q.moveTo(x0, y0); q.lineTo(x1, y1); q.stroke(); const [u, v] = at(i - 0.5, (RI + RO) / 2 + 4); q.beginPath(); q.arc(u, v, 2.6, 0, TAU); q.fill(); }
    line(0.06, 1); words(q); // 字先压凹，再上金
    const R = rand(31); for (let i = 0; i < 46; i++) { const x = 60 + R() * 930, y = 30 + R() * 1356, a = R() * TAU, l = 14 + R() * R() * 150; line(0.36 + R() * 0.34, 0.7 + R() * 0.9); q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + R() * 14, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); q.stroke(); } // 划痕
  };
  const words = (q) => { text(q, B.cover.script.toUpperCase(), CX, 196, 30, { sp: 10, max: 620 }); const n = B.cover.name; text(q, cn(n) ? n : n.toUpperCase(), CX, 1096, cn(n) ? 96 : 100, { sp: cn(n) ? 18 : 12, max: 720, weight: cn(n) ? 700 : 400 }); text(q, B.cover.vol.replace(/\s*·\s*/, '  ·  '), CX, 1178, 23, { sp: 6, max: 560 }); };
  const edge = (x, y) => { const d = Math.min(TW - x, y, TH_ - y), c = Math.hypot(TW - x, Math.min(y, TH_ - y)); return Math.max(0, 1 - d / 34) * 0.82 + Math.max(0, 1 - c / 170) * 0.5 + Math.max(0, 1 - Math.abs(x - 62) / 16) * 0.24; };
  shade(g, TW, TH_, { soft, fine, pal: LEATHER, edge });
  gild(g, mk, TW, TH_, (q) => { words(q); const top = T[0]; star(q, top.x, top.y - top.h - 12, 34, 8, 0.3); const [x0, y0] = at(N, RI + 16), [x1, y1] = at(N, RO - 2); q.lineWidth = 7; q.beginPath(); q.moveTo(x0, y0); q.lineTo(x1, y1); q.stroke(); q.lineWidth = 2; q.beginPath(); q.arc(CX, CY, RO + 26, 0, TAU); q.stroke(); }, 17);
}
// 开窗的封面：皮面上挖一个拱形的洞，画嵌在底下。img.window 是那张画，WIN 是画里窗子的位置（原图像素）
const WIN = { cx: 469, rx: 368, top: 111, ry: 325, bottom: 1180 }, AX = 556, AY = 104, AK = 620 / 736;
export function arch(d = 0) { const rx = WIN.rx * AK + d, ry = WIN.ry * AK + d, y = AY + WIN.ry * AK, y1 = AY + (WIN.bottom - WIN.top) * AK + d, P = [[AX - rx, y1]]; for (let i = 0; i <= 64; i++) { const a = Math.PI * (1 + i / 64); P.push([AX + Math.cos(a) * rx, y + Math.sin(a) * ry]); } P.push([AX + rx, y1]); return P; }
export function paintWindow(g, mk, img) {
  if (PRE.face && PRE.mask) for (const [q, im] of [[g, PRE.face], [mk, PRE.mask]]) q.drawImage(im, 0, 0, TW, TH_); else windowSkin(g, mk);
  // 画比洞大一圈，斜着看也不会露边
  for (const [q, f] of [[g, 0], [mk, '#000']]) { q.save(); archPath(q, 9); q.clip(); if (f) { q.fillStyle = f; q.fillRect(0, 0, TW, TH_); } else if (!img.window) { const h = q.createLinearGradient(0, AY, 0, AY + (WIN.bottom - WIN.top) * AK); h.addColorStop(0, '#22463a'); h.addColorStop(0.6, '#d8c48a'); h.addColorStop(1, '#2f5a45'); q.fillStyle = h; q.fillRect(0, 0, TW, TH_); q.fillStyle = '#f6e3b0'; q.beginPath(); q.arc(AX, AY + (WIN.bottom - WIN.top) * AK * 0.4, WIN.rx * AK * 0.5, 0, 7); q.fill(); } // 图没取到：画一轮月亮
    else { q.imageSmoothingQuality = 'high'; q.drawImage(img.window, AX - WIN.cx * AK, AY - WIN.top * AK, img.window.width * AK, img.window.height * AK); } q.restore(); }
}
const archPath = (q, d) => { q.beginPath(); arch(d).forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](x, y)); q.closePath(); };
export function windowSkin(g, mk) {
  const X0 = 92, X1 = TW - 50, Y0 = 52, Y1 = TH_ - 52, n = B.cover.name, path = archPath;
  const STARS = [[286, 152, 25], [846, 176, 21], [234, 262, 9], [352, 100, 8], [764, 98, 11], [900, 292, 9], [208, 356, 5], [914, 116, 6], [892, 236, 4], [250, 96, 5], [806, 118, 4], [224, 196, 5], [902, 372, 4]];
  const words = (q) => { text(q, cn(n) ? n : n.toUpperCase(), AX, 1158, cn(n) ? 92 : 100, { sp: cn(n) ? 18 : 12, max: 700, weight: cn(n) ? 700 : 400 }); text(q, B.cover.script.toUpperCase(), AX, 1226, 27, { sp: 10, max: 600 }); text(q, B.cover.vol.replace(/\s*·\s*/, '  ·  '), AX, 1278, 20, { sp: 6, max: 520 }); };
  const soft = (q) => { q.fillStyle = grayOf(0.12); q.fillRect(34, 0, 17, TH_); for (const b of BANDS) { const y = b * TH_; q.fillStyle = grayOf(0.86); q.beginPath(); q.moveTo(-10, y - 17); q.lineTo(96, y - 12); q.quadraticCurveTo(134, y - 8, 158, y); q.quadraticCurveTo(134, y + 8, 96, y + 12); q.lineTo(-10, y + 17); q.closePath(); q.fill(); } q.fillStyle = grayOf(0.72); path(q, 15); q.fill(); };
  const fine = (q) => { const line = (v, w) => { q.strokeStyle = q.fillStyle = grayOf(v); q.lineWidth = w; }; line(0.08, 5); q.strokeRect(X0, Y0, X1 - X0, Y1 - Y0); line(0.2, 2); q.strokeRect(X0 + 15, Y0 + 15, X1 - X0 - 30, Y1 - Y0 - 30); line(0.1, 4); path(q, 27); q.stroke(); line(0.06, 1); words(q); for (const [x, y, r] of STARS) star(q, x, y, r, r > 10 ? 8 : 4, 0.3); const R = rand(31); for (let i = 0; i < 40; i++) { const x = 60 + R() * 930, y = 30 + R() * 1356, a = R() * TAU, l = 14 + R() * R() * 150; line(0.36 + R() * 0.34, 0.7 + R() * 0.9); q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + R() * 14, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); q.stroke(); } };
  const edge = (x, y) => { const d = Math.min(TW - x, y, TH_ - y), c = Math.hypot(TW - x, Math.min(y, TH_ - y)); return Math.max(0, 1 - d / 30) * 0.8 + Math.max(0, 1 - c / 170) * 0.5 + Math.max(0, 1 - Math.abs(x - 62) / 16) * 0.24; };
  shade(g, TW, TH_, { soft, fine, pal: LEATHER, edge });
  gild(g, mk, TW, TH_, (q) => { words(q); for (const [x, y, r] of STARS) star(q, x, y, r, r > 10 ? 8 : 4, 0.3); q.lineWidth = 2.4; path(q, 27); q.stroke(); }, 17);
}
// 书脊：五道棱，第二格是名字，第五格是日期，其余格子各压一颗小星
export function spineArt() {
  const c = cv(TH_ * K, SPINE_H * K), g = c.getContext('2d'); g.scale(K, K); const H = SPINE_H, cell = [0, ...BANDS, 1].map((v) => v * TH_), mid = (i) => (cell[i] + cell[i + 1]) / 2, wide = (i) => cell[i + 1] - cell[i] - 62;
  const n = B.cover.name, words = (q) => { text(q, cn(n) ? n : n.toUpperCase(), mid(1), H / 2 + 14, 42, { sp: 4, max: wide(1), weight: cn(n) ? 700 : 400 }); text(q, B.cover.vol.split('·').pop().trim(), mid(4), H / 2 + 10, 28, { sp: 5, max: wide(4) }); };
  shade(g, TH_, H, { pal: LEATHER, seed: 23, soft: (q) => { for (const b of BANDS) { q.fillStyle = grayOf(0.2); q.fillRect(b * TH_ - 27, 0, 54, H); q.fillStyle = grayOf(0.84); q.fillRect(b * TH_ - 15, 0, 30, H); } }, fine: (q) => { q.strokeStyle = q.fillStyle = grayOf(0.08); q.lineWidth = 2.4; for (const b of BANDS) for (const s of [-34, 34]) { q.beginPath(); q.moveTo(b * TH_ + s, 0); q.lineTo(b * TH_ + s, H); q.stroke(); } words(q); for (const i of [0, 2, 3, 5]) { star(q, mid(i), H / 2, i === 0 || i === 5 ? 22 : 34, 8, 0.32); } }, edge: (x, y) => { const d = Math.min(x, TH_ - x); let m = Math.max(0, 1 - d / 40) * 0.9; for (const b of BANDS) m = Math.max(m, Math.max(0, 1 - Math.abs(x - b * TH_) / 15) * 0.55); return m; } });
  const mk = cv(TH_ * K, SPINE_H * K), m = mk.getContext('2d'); m.fillStyle = '#000'; m.fillRect(0, 0, mk.width, mk.height); gild(g, m, TH_, H, (q) => { words(q); for (const i of [2, 3]) star(q, mid(i), H / 2, 30, 8, 0.3); }, 29); return [c, mk];
}
// 铜包角：边上磨亮，凹处发黑，两圈刻线加三颗铆钉。画布的原点是书角
export const CORNER = 3.5; // 厘米
export function cornerPts() { const P = [[0, 0], [1, 0], [0.985, 0.07]]; for (let i = 0; i <= 26; i++) { const t = i / 26, a = t * Math.PI / 2, r = 0.36 + 0.035 * Math.cos(t * TAU * 3), d = 1 - 0; P.push([0.93 * Math.cos(a) ** 1.0 * (1 - r * Math.sin(2 * a) * 0.72) * d, 0.93 * Math.sin(a) * (1 - r * Math.sin(2 * a) * 0.72) * d]); } P.push([0.07, 0.985], [0, 1]); return P; }
export function brassArt() {
  const s = 256, c = cv(s * K, s * K), g = c.getContext('2d'); g.scale(K, K); const P = cornerPts().map(([x, y]) => [x * s, y * s]), R = [[34, 34], [172, 30], [30, 172]];
  shade(g, s, s, { pal: BRASS, seed: 41, grain: 0.25, deep: 9, rub: 1, soft: (q) => { q.fillStyle = grayOf(0.36); q.fillRect(0, 0, s, s); q.fillStyle = grayOf(0.7); shape(q, P); for (const [x, y] of R) { q.fillStyle = grayOf(0.3); q.beginPath(); q.arc(x, y, 14, 0, TAU); q.fill(); q.fillStyle = grayOf(1); q.beginPath(); q.arc(x, y, 10, 0, TAU); q.fill(); } }, fine: (q) => { q.strokeStyle = grayOf(0.06); q.lineWidth = 3; q.beginPath(); P.slice(2, -2).forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](x * 0.88, y * 0.88)); q.stroke(); q.lineWidth = 1.6; q.beginPath(); P.slice(2, -2).forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](x * 0.8, y * 0.8)); q.stroke(); }, edge: (x, y) => Math.max(0, 1 - Math.min(x, y) / 12) * 0.7 }); return c;
}
