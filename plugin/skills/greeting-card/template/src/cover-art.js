// 封面设计。每个方向只有一个想法：先把整张封面平着画好（带层与层之间的影子），再把同样的形状做成真的一层层纸，贴同一张画。
// 坐标都是 1024 × 1418 的封面，原点在左上角。
import B from '../content/book.js';
import { outlines } from './surface.js';
export const CW = 1024, CH = 1416, SC = 1.5;
const rand = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const DIDOT = '"Didot", "Bodoni 72", "Playfair Display", "Iowan Old Style", Georgia, serif', SONG = '"Songti SC", "STSong", "Noto Serif CJK SC", "SimSun", serif', SMALL = '"Avenir Next", "Futura", "Helvetica Neue", "PingFang SC", sans-serif';
const cn = (s) => /[\u4e00-\u9fff]/.test(s);
function text(g, s, x, y, size, { font = DIDOT, weight = 400, style = '', sp = 0, align = 'center', max = 0, color } = {}) {
  g.textAlign = align; g.textBaseline = 'alphabetic'; const set = (z) => { g.font = `${style} ${weight} ${z}px ${font}`; g.letterSpacing = sp + 'px'; }; set(size); const w = g.measureText(s).width; if (max && w > max) set(size * max / w); if (color) g.fillStyle = color; g.fillText(s, x + (align === 'center' ? sp / 2 : 0), y); g.letterSpacing = '0px';
}
const trace = (g, P) => { g.beginPath(); P.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); };
// 纸面：细颗粒加几根纤维
function tooth(g, a = 0.05, seed = 3) { const R = rand(seed); for (let i = 0; i < 9000; i++) { g.fillStyle = R() < 0.5 ? `rgba(0,0,0,${a * R()})` : `rgba(255,255,255,${a * R()})`; g.fillRect(R() * CW, R() * CH, 1 + R() * 1.6, 1 + R()); } g.lineWidth = 0.7; for (let i = 0; i < 260; i++) { const x = R() * CW, y = R() * CH, t = R() * 6.3, l = 8 + R() * 22; g.strokeStyle = R() < 0.5 ? `rgba(0,0,0,${a})` : `rgba(255,255,255,${a * 1.2})`; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(t) * l * 0.5 + 3, y + Math.sin(t) * l * 0.5, x + Math.cos(t) * l, y + Math.sin(t) * l); g.stroke(); } }

// 剪出来的冷杉：从左边树脚沿着枝条走到树尖，再从右边下来
export function fir(x, y, w, h, n, R) {
  const L = [], Q = [], tr = w * 0.045, y0 = y - h * 0.05; for (let i = 0; i < n; i++) { const t = i / n, hw = w / 2 * Math.pow(1 - t, 0.92), yy = y0 - (h * 0.95) * t, up = h * 0.95 / n, j = () => 1 + (R() - 0.5) * 0.12; const side = (s, a) => { const k = hw * j(); a.push([[x + s * k, yy + up * 0.16], [x + s * k * 0.72, yy - up * 0.2], [x + s * k * 0.42, yy - up * 0.62]]); }; side(-1, L); side(1, Q); }
  return [[x - tr, y + 4], [x - tr, y0 + h * 0.02], ...L.flat(), [x, y - h], ...Q.reverse().flatMap((t) => t.reverse()), [x + tr, y0 + h * 0.02], [x + tr, y + 4]];
}
// 地平线加树：从左到右一条边；树另外给，用的人自己叠上去
function land(x0, x1, yOf, trees, R) { const P = []; for (let x = x0; x <= x1; x += 8) P.push([x, yOf(x)]); P.push([x1, yOf(x1)]); P.trees = trees.map(([x, h, w = h * 0.56, n = Math.max(4, Math.round(h / 34))]) => fir(x, yOf(x) + 6, w, h, n, R)); return P; }
// 洞里减掉树，再把剩下的形状重新描一圈边：树和树挨着、压着都没关系，出来的边不会自己打结
function carve(P, trees) { const k = 0.75, c = document.createElement('canvas'); c.width = Math.round(CW * k); c.height = Math.round(CH * k); const g = c.getContext('2d', { willReadFrequently: true }); g.scale(k, k); trace(g, P); g.fill(); g.globalCompositeOperation = 'destination-out'; for (const t of trees) { trace(g, t); g.fill(); } const L = outlines(c, c.width), size = (l) => Math.abs(l.reduce((a, [x, y], i) => { const [u, v] = l[(i + 1) % l.length]; return a + x * v - u * y; }, 0)); return L.sort((a, b) => size(b) - size(a))[0].map(([x, y]) => [x * CW, y * CH]); }

// ---------------------------------------------------------------- 1 剪纸景深
const NIGHT = { pal: ['#143a30', '#1f5446', '#3f7d6c', '#8dbba6', '#fbf1d3'], rim: ['#2c5a4c', '#3c7363', '#67a08e', '#bcd9c9'], ink: '#0b241d' };
let nightMemo = null;
function nightLayers() {
  if (nightMemo) return nightMemo;
  const R = rand(12), arc = (cx, cy, r, yR, yL) => { const a0 = Math.asin(Math.min(1, (yR - cy) / r)), a1 = -Math.PI - Math.asin(Math.min(1, (yL - cy) / r)), P = []; for (let i = 0; i <= 90; i++) { const a = a0 + (a1 - a0) * i / 90; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return P; };
  const out = [];
  { const y = (x) => 985 + 16 * Math.sin(x / 130 + 0.6) - 8 * Math.sin(x / 47), x0 = 122, x1 = 902, r = 390, P = land(x0, x1, y, [[206, 470, 236], [306, 286, 156], [382, 160, 92], [822, 560, 280], [716, 322, 172], [642, 170, 98]], R), A = []; for (let i = 0; i <= 80; i++) { const a = -Math.PI * i / 80; A.push([512 + Math.cos(a) * r, 512 + Math.sin(a) * r]); } out.push(carve([...P, [x1, y(x1)], ...A], P.trees)); }
  const ring = (cy, r, y, trees) => { const h = (yy) => Math.sqrt(Math.max(0, r * r - (yy - cy) ** 2)); let xa = 512 - h(y(300)), xb = 512 + h(y(720)); xa = 512 - h(y(xa)); xb = 512 + h(y(xb)); const P = land(xa, xb, y, trees, R); out.push(carve([...P, ...arc(512, cy, r, y(xb), y(xa))], P.trees)); };
  ring(556, 338, (x) => 902 - 14 * Math.sin((x - 300) / 120), [[322, 250, 138], [384, 158, 90], [676, 220, 122], [742, 300, 160]].map((t) => t));
  ring(576, 268, (x) => 838 - 22 * Math.exp(-(((x - 520) / 120) ** 2)) - 6 * Math.sin(x / 40), [[352, 178, 98], [404, 112, 64], [636, 128, 72], [690, 186, 102]]);
  ring(590, 200, (x) => 792 + 8 * Math.sin(x / 60), [[388, 96, 56], [424, 66, 40], [612, 84, 48], [646, 112, 62]]);
  return nightMemo = out;
}
function paintNight(g, img, foil) {
  const L = nightLayers(), { pal, ink } = NIGHT; g.fillStyle = pal[4]; g.fillRect(0, 0, CW, CH);
  const m = g.createRadialGradient(512, 560, 30, 512, 590, 210); m.addColorStop(0, '#fffaea'); m.addColorStop(1, '#f3dfae'); g.fillStyle = m; g.fillRect(250, 340, 524, 520);
  const sheet = (k) => { g.save(); g.beginPath(); g.rect(-60, -60, CW + 120, CH + 120); L[k].forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); for (const [b, dx, dy, a] of [[34, 9, 16, 0.42], [7, 2.5, 4, 0.5]]) { g.shadowColor = `rgba(6,24,20,${a})`; g.shadowBlur = b * SC; g.shadowOffsetX = dx * SC; g.shadowOffsetY = dy * SC; g.fillStyle = pal[k]; g.fill('evenodd'); } g.restore(); };
  sheet(3); sheet(2);
  // 两个人站在第三层的坡上，背后是月亮
  const im = [img.wisher?.stand, img.presenter].filter(Boolean), hs = [214, 230]; im.forEach((p, i) => { const h = hs[i], w = p.width * h / p.height, x = 512 + (im.length === 1 ? 0 : i ? 58 : -52) - w / 2, y = 828 - h; g.save(); g.shadowColor = 'rgba(30,40,30,.35)'; g.shadowBlur = 12; g.shadowOffsetX = 5; g.shadowOffsetY = 5; g.drawImage(p, x, y, w, h); g.restore(); });
  sheet(1); sheet(0);
  const R = rand(41); for (let i = 0; i < 60; i++) { const x = 60 + R() * 904, y = 50 + R() * 470; if (Math.hypot(x - 512, y - 512) < 425) continue; const r = 1.8 + R() * R() * 5; foil(null, (q) => { q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); }); }
  title(foil, 1186);
  return L;
}
function title(foil, y, size = 128) { const n = B.cover.name; foil(null, (g) => { text(g, B.cover.script.toUpperCase(), 512, y - 124, 23, { font: SMALL, weight: 500, sp: 11, max: 760 }); text(g, n, 512, y, cn(n) ? size * 0.86 : size, { font: cn(n) ? SONG : DIDOT, weight: cn(n) ? 700 : 400, max: 760, sp: cn(n) ? 14 : 0 }); g.fillRect(488, y + 46, 48, 2); text(g, B.cover.vol.replace(/\s*·\s*/, '  ·  '), 512, y + 96, 19, { font: SMALL, weight: 500, sp: 7, max: 700 }); }); }

// ---------------------------------------------------------------- 2 大数字
const BIG = { paper: '#efe6d4', night: ['#12342c', '#2a6152', '#7fb09c', '#f7ecd0'], red: '#b3261e' };
export const OBI = 1122;
function paintBig(g, img, foil) {
  const { paper, night, red } = BIG; g.fillStyle = paper; g.fillRect(0, 0, CW, CH); tooth(g, 0.06, 7);
  const num = (B.cover.vol.split('·').pop().match(/\d+/) || [])[0] || B.cover.name.replace(/^(给|For )/, ''), c = document.createElement('canvas'); c.width = CW * SC; c.height = CH * SC; const q = c.getContext('2d'); q.scale(SC, SC);
  // 数字撑满到出血
  q.textAlign = 'left'; q.textBaseline = 'alphabetic'; const f = (z) => `700 ${z}px "Bodoni 72", ${cn(num) ? SONG : DIDOT}`; q.font = f(1000); const m = q.measureText(num), bw = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, z = Math.min(1000 * 1092 / bw, 1160), k = z / 1000, w = bw * k, x = (CW - w) / 2 + m.actualBoundingBoxLeft * k; q.font = f(z); const by = 1010; q.fillText(num, x, by); const top = by - m.actualBoundingBoxAscent * k;
  q.globalCompositeOperation = 'source-atop'; const s = q.createLinearGradient(0, top, 0, by); s.addColorStop(0, night[0]); s.addColorStop(1, night[1]); q.fillStyle = s; q.fillRect(0, 0, CW, CH);
  const R = rand(21); q.fillStyle = '#e3b04b'; q.beginPath(); q.arc(368, top + 232, 50, 0, 7); q.fill(); q.fillStyle = night[3]; for (let i = 0; i < 190; i++) { q.globalAlpha = 0.5 + R() * 0.5; q.beginPath(); q.arc(R() * CW, top + R() * (by - top), 1.6 + R() * R() * 5.5, 0, 7); q.fill(); } q.globalAlpha = 1;
  const hill = (y0, col, trees, a, ph) => { const y = (x) => y0 + a * Math.sin(x / 150 + ph), E = land(-20, 1044, y, trees, R), P = [...E, [1060, CH], [-40, CH]]; q.fillStyle = col; for (const t of [P, ...E.trees]) { trace(q, t); q.fill(); } };
  hill(by - 190, '#3f7d6c', [[80, 150], [150, 220], [230, 130], [420, 190], [560, 150], [800, 210], [880, 140], [960, 230]], 16, 0.4); hill(by - 112, '#1c4a3d', [[40, 260], [330, 210], [470, 150], [700, 170], [930, 280]], 14, 2); hill(by - 52, '#8dbba6', [], 10, 1);
  g.save(); g.shadowColor = 'rgba(60,40,20,.0)'; g.drawImage(c, 0, 0, CW, CH); g.restore();
  // 压凹的边：上沿一道暗、下沿一道亮
  // 两个人站在数字的雪地上，走出了数字的边
  const im = [img.wisher?.stand, img.presenter].filter(Boolean); im.forEach((p, i) => { const h = i ? 300 : 280, wd = p.width * h / p.height, X = (im.length === 1 ? 512 : i ? 566 : 452) - wd / 2; g.save(); g.shadowColor = 'rgba(20,30,24,.35)'; g.shadowBlur = 14; g.shadowOffsetX = 6; g.shadowOffsetY = 4; g.drawImage(p, X, by - 22 - h, wd, h); g.restore(); });
  text(g, B.cover.script, 72, 118, 44, { align: 'left', color: '#1b2a24', style: 'italic' }); g.fillStyle = red; g.beginPath(); g.arc(936, 102, 22, 0, 7); g.fill(); g.fillStyle = '#1b2a24'; g.fillRect(72, 146, 880, 1.6); text(g, B.cover.vol.split('·').pop().trim(), 72, 180, 18, { font: SMALL, weight: 500, sp: 6, align: 'left', color: '#1b2a24' }); text(g, 'VOL. 1', 952, 180, 18, { font: SMALL, weight: 500, sp: 6, align: 'right', color: '#1b2a24' });
  // 腰封
  g.save(); g.shadowColor = 'rgba(50,20,10,.5)'; g.shadowBlur = 20; g.shadowOffsetY = -4; g.fillStyle = red; g.fillRect(-40, OBI, CW + 80, CH); g.restore(); const e = g.createLinearGradient(0, OBI, 0, CH); e.addColorStop(0, 'rgba(255,255,255,.08)'); e.addColorStop(1, 'rgba(0,0,0,.10)'); g.fillStyle = e; g.fillRect(0, OBI, CW, CH - OBI);
  const n = B.cover.name; text(g, n, 72, 1306, cn(n) ? 122 : 142, { align: 'left', font: cn(n) ? SONG : DIDOT, weight: cn(n) ? 700 : 400, color: paper, max: 700 }); clawd(g, 868, 1244, 5.4, paper);
}
function clawd(g, x, y, u, c) { const px = (a, r, w = 1, h = 1) => g.fillRect(x + a * u, y + r * u * 2, w * u, h * u * 2); g.fillStyle = c; px(3, 0, 12, 1); px(3, 1, 2, 1); px(6, 1, 6, 1); px(13, 1, 2, 1); px(3, 2, 12, 2); px(1, 2, 2, 1); px(15, 2, 2, 1); for (const k of [4, 6, 11, 13]) px(k, 4, 1, 1); }

// ---------------------------------------------------------------- 3 满版植物烫印
export const LABEL = [512, 712, 206, 262];
function paintBotanic(g, img, foil, clothFill) {
  clothFill(); const cloth = '#1f4d3d', G = 'gold', CR = '#f3e7cc', RD = '#c8453a', R = rand(77), dark = '#123a2d';
  const occ = document.createElement('canvas'); occ.width = 256; occ.height = 355; const o = occ.getContext('2d', { willReadFrequently: true }); o.scale(0.25, 0.25);
  const both = (paint, col) => { for (const s of [1, -1]) { const run = (q) => { q.save(); q.translate(512, 0); q.scale(s, 1); q.translate(-512, 0); paint(q); q.restore(); }; if (col === G) foil(null, run); else foil.cut(run, col); if (s === 1) { o.save(); o.fillStyle = o.strokeStyle = '#000'; paint(o); o.restore(); } } };
  const bez = (P, t) => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; return [a * P[0] + b * P[2] + c * P[4] + d * P[6], a * P[1] + b * P[3] + c * P[5] + d * P[7]]; };
  const dir = (P, t) => { const [x0, y0] = bez(P, Math.max(0, t - 0.01)), [x1, y1] = bez(P, Math.min(1, t + 0.01)); return Math.atan2(y1 - y0, x1 - x0); };
  const at = (q, x, y, a, f) => { q.save(); q.translate(x, y); q.rotate(a); f(q); q.restore(); };
  const holly = (q, L) => { const w = L * 0.3, n = 4; q.beginPath(); q.moveTo(0, 0); for (const s of [-1, 1]) { const S = []; for (let i = 0; i < n; i++) { S.push([[L * (i + 0.35) / n, s * w * 0.62], [L * (i + 0.72) / n, s * w * (1.12 - 0.12 * i)]]); } if (s < 0) { for (const [a, b] of S) { q.quadraticCurveTo(a[0], a[1], b[0], b[1]); } q.quadraticCurveTo(L * 0.92, s * w * 0.3, L, 0); } else { for (const [a, b] of S.reverse()) { q.quadraticCurveTo(b[0] + L * 0.08, w * 0.5, b[0], b[1]); } q.quadraticCurveTo(L * 0.06, w * 0.5, 0, 0); } } q.closePath(); q.fill(); };
  const leaf = (q, L, w = L * 0.24) => { q.beginPath(); q.moveTo(0, 0); q.bezierCurveTo(L * 0.25, -w * 1.25, L * 0.7, -w, L, 0); q.bezierCurveTo(L * 0.7, w, L * 0.25, w * 1.25, 0, 0); q.fill(); };
  const rib = (x, y, a, L) => { for (const s of [1, -1]) foil.cut((g) => { g.save(); g.translate(512, 0); g.scale(s, 1); g.translate(-512, 0); g.translate(x, y); g.rotate(a); g.lineCap = 'round'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(L * 0.1, 0); g.lineTo(L * 0.86, 0); g.stroke(); g.lineWidth = 1.6; for (let i = 1; i < 4; i++) for (const e of [-1, 1]) { g.beginPath(); g.moveTo(L * (0.12 + i * 0.17), 0); g.lineTo(L * (0.24 + i * 0.17), e * L * 0.1); g.stroke(); } g.restore(); }, dark); };
  const stem = (P, w, kind, { from = 0.1, n = 9, L = 78, shrink = 0.45, berry = 0 } = {}) => {
    both((q) => { q.lineWidth = w; q.lineCap = 'round'; q.beginPath(); q.moveTo(P[0], P[1]); q.bezierCurveTo(...P.slice(2)); q.stroke(); }, G);
    for (let i = 0; i < n; i++) { const t = from + (1 - from) * i / (n - 1), [x, y] = bez(P, t), a = dir(P, t), l = L * (1 - shrink * t);
      if (kind === 'fir') both((q) => { q.lineWidth = 3; q.lineCap = 'round'; for (const s of [-1, 1]) { q.beginPath(); q.moveTo(x, y); q.lineTo(x + Math.cos(a + s * 0.72) * l, y + Math.sin(a + s * 0.72) * l); q.stroke(); } }, G);
      else for (const s of i === n - 1 ? [0] : [-1, 1]) { const b = a + s * (kind === 'holly' ? 0.95 : 0.8); foil.cut((q) => { for (const m of [1, -1]) { q.save(); q.translate(512, 0); q.scale(m, 1); q.translate(-512, 0); q.lineWidth = 9; q.lineJoin = 'round'; at(q, x, y, b, (z) => { kind === 'holly' ? holly(z, l) : leaf(z, l); z.stroke(); }); q.restore(); } }, cloth); both((q) => at(q, x, y, b, (z) => (kind === 'holly' ? holly(z, l) : leaf(z, l))), G); rib(x, y, b, l); }
      if (berry && i % berry === 1) for (const [dx, dy] of [[-10, 0], [9, -7], [4, 12]]) both((q) => { q.beginPath(); q.arc(x + dx, y + dy, 9.5, 0, 7); q.fill(); }, RD); }
  };
  // 右半边，左半边镜像。枝条从底部中间长出来，绕过标签，到顶上合拢
  stem([512, 1345, 640, 1330, 800, 1240, 800, 1080], 6, 'holly', { n: 6, L: 104, berry: 2 }); stem([800, 1090, 800, 940, 880, 880, 868, 720], 5, 'holly', { n: 6, L: 98, berry: 2, from: 0.16 }); stem([868, 730, 850, 560, 780, 520, 800, 390], 5, 'leaf', { n: 8, L: 84, from: 0.12 }); stem([800, 400, 800, 250, 680, 170, 520, 178], 5, 'leaf', { n: 9, L: 80, from: 0.12, shrink: 0.3 });
  stem([700, 1296, 820, 1330, 900, 1300, 940, 1200], 4, 'fir', { n: 15, L: 62, from: 0.08 }); stem([806, 1010, 740, 1090, 640, 1130, 560, 1096], 4, 'fir', { n: 16, L: 56, from: 0.1 }); stem([872, 660, 940, 600, 960, 500, 930, 410], 4, 'fir', { n: 15, L: 54, from: 0.14 }); stem([806, 420, 720, 440, 640, 420, 590, 360], 4, 'fir', { n: 14, L: 52, from: 0.12 }); stem([760, 250, 840, 230, 920, 180, 940, 96], 4, 'holly', { n: 5, L: 84, from: 0.2, berry: 2 }); stem([868, 830, 930, 860, 960, 930, 948, 1030], 4, 'leaf', { n: 6, L: 62, from: 0.2 }); stem([640, 186, 660, 120, 620, 84, 560, 76], 4, 'leaf', { n: 5, L: 52, from: 0.2 });
  // 一对小鸟，隔着标签相望
  both((q) => { q.save(); q.translate(664, 1010); q.beginPath(); q.moveTo(-56, -26); q.lineTo(-38, -34); q.bezierCurveTo(-30, -62, 8, -60, 18, -34); q.bezierCurveTo(38, -10, 66, 4, 108, 6); q.lineTo(64, 24); q.bezierCurveTo(34, 44, -18, 40, -34, 4); q.bezierCurveTo(-40, -8, -42, -18, -38, -22); q.closePath(); q.fill(); q.restore(); }, CR);
  both((q) => { q.save(); q.translate(664, 1010); q.beginPath(); q.moveTo(-2, -12); q.bezierCurveTo(20, -14, 40, 2, 62, 12); q.bezierCurveTo(34, 26, 4, 20, -2, -12); q.fill(); q.beginPath(); q.arc(-18, -36, 3.6, 0, 7); q.fill(); q.restore(); }, dark);
  // 空隙里补星星和雪点，不压到枝叶
  o.fillStyle = '#000'; o.beginPath(); o.ellipse(512, 712, LABEL[2] + 44, LABEL[3] + 44, 0, 0, 7); o.fill();
  const star = (q, x, y, r) => { q.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 - Math.PI / 2, k = i % 2 ? r * 0.3 : i % 4 ? r * 0.55 : r; q.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } q.closePath(); q.fill(); }, D = o.getImageData(0, 0, 256, 355).data, free = (x, y, r) => { for (let b = -r; b <= r; b += 4) for (let a = -r; a <= r; a += 4) if (D[(Math.round((y + b) / 4) * 256 + Math.round((x + a) / 4)) * 4 + 3] > 20) return false; return true; }, put = [];
  for (let i = 0; i < 5200; i++) { const big = i < 1700, r = big ? 24 : 4 + R() * 3.4, x = 524 + R() * 440, y = 52 + R() * 1316; if (!free(x, y, big ? 32 : r + 9) || put.some(([a, b, c]) => Math.hypot(a - x, b - y) < c + r + (big ? 34 : 15))) continue; put.push([x, y, r]); both((q) => (big ? star(q, x, y, r) : (q.beginPath(), q.arc(x, y, r, 0, 7), q.fill())), big ? G : CR); }
  // 标签：一块椭圆的棉纸
  const [lx, ly, rx, ry] = LABEL, oval = (d) => { g.beginPath(); g.ellipse(lx, ly, rx + d, ry + d, 0, 0, 7); }; foil(null, (q) => { q.lineWidth = 3; q.beginPath(); q.ellipse(lx, ly, rx + 22, ry + 22, 0, 0, 7); q.stroke(); });
  g.save(); g.shadowColor = 'rgba(4,20,14,.55)'; g.shadowBlur = 20; g.shadowOffsetX = 5; g.shadowOffsetY = 9; g.fillStyle = '#f4ead3'; oval(0); g.fill(); g.restore(); foil.cut((q) => { q.beginPath(); q.ellipse(lx, ly, rx, ry, 0, 0, 7); q.fill(); }, '#f4ead3'); g.save(); oval(0); g.clip(); tooth(g, 0.05, 5); g.restore(); g.strokeStyle = dark; g.lineWidth = 2; oval(-16); g.stroke(); g.lineWidth = 1; oval(-23); g.stroke();
  const n = B.cover.name; text(g, B.cover.script.toUpperCase(), lx, ly - 104, 19, { font: SMALL, weight: 500, sp: 6, max: 290, color: dark }); const parts = cn(n) ? [n] : n.split(' '); if (parts.length > 1) { text(g, parts[0], lx, ly - 26, 50, { style: 'italic', color: dark }); text(g, parts.slice(1).join(' '), lx, ly + 72, 112, { max: 320, color: dark }); } else text(g, n, lx, ly + 34, 92, { font: SONG, weight: 700, max: 300, color: dark }); g.fillStyle = RD; g.beginPath(); g.arc(lx, ly + 112, 5, 0, 7); g.fill(); text(g, B.cover.vol.split('·').pop().trim(), lx, ly + 154, 17, { font: SMALL, weight: 500, sp: 6, max: 260, color: dark });
}

export const CLOTHS = { 1: '#1c4a3d', 2: '#e6dcc7', 3: '#1f4d3d', 4: '#2c3a2f', 5: '#2c3a2f' };
export function paintCover(v, g, img, foil, clothFill) { if (v === 1) return paintNight(g, img, foil); if (v === 2) return paintBig(g, img, foil); return paintBotanic(g, img, foil, clothFill); }
// 要做成真纸层的形状：[轮廓类型, 数据, 离封面多高, 多厚, 纸边颜色]
export function relief(v) { if (v === 1) return nightLayers().map((P, k) => ['hole', P, (3 - k) * 0.1, 0.1, NIGHT.rim[k]]); if (v === 2) return [['band', OBI, 0, 0.035, '#8f1d17']]; return [['oval', LABEL, 0, 0.05, '#e3d6b8']]; }
