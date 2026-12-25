// 桌面：书下面的桌布或切割垫，加上做这本书用的东西（胶带、铅笔、剪的雪花、小彩旗、碎纸）。
// 碎纸、雪花、彩旗都很轻，书页落下来的风会把它们带起来一点。
import * as THREE from 'three';
import { cv, TH, motifParts } from './content.js';
import { DESKS } from '../themes/desks.js';
import { buildStage } from './stage.js';

const PI = Math.PI, HALF = PI / 2;
let rs = 1; const rnd = (seed) => { if (seed !== undefined) rs = seed; rs = (rs * 16807) % 2147483647; return rs / 2147483647; };
const pickOf = (a) => a[Math.floor(rnd() * a.length) % a.length];

// 每个跨页一套景：桌面的色调（乘在木纹上，按 sRGB 算）、天光和主光的颜色与强弱、彩旗的花色。
// 翻页时用一秒左右慢慢变过去，彩旗从一头到另一头挨个翻面，露出下一页的花色
const MOODS = [
  { tint: [1, 1, 1], sky: 0xeef0ff, hemi: 2.15, sun: 0xffeed8, sunI: 1.95, flags: ['dot:#f2a9b9', '#ffd36a', 'gingham', 'stripe:#9fc8ee', '#fdf7ea', 'dot:#d8402e', 'stripe:#a9d8c0'] }, // 封面
  { tint: [1.03, 1.0, 0.94], sky: 0xf4f0ff, hemi: 2.15, sun: 0xfff0d6, sunI: 2.0, flags: ['stripe:#f2a9b9', 'dot:#ffd36a', '#fdf7ea', 'gingham', 'dot:#9fc8ee', '#a9d8c0'] }, // 目录
  { tint: [0.9, 0.93, 1.0], sky: 0xdfe6ff, hemi: 1.95, sun: 0xe9efff, sunI: 1.75, flags: ['dot:#3a4a8c', '#9fc8ee', 'stripe:#5b6fb8', '#fdf7ea', 'dot:#9fc8ee', '#2c3a72'] }, // 屏幕里：傍晚，偏蓝
  { tint: [1.03, 1.01, 0.95], sky: 0xfff6ea, hemi: 2.2, sun: 0xfff2d6, sunI: 2.05, flags: ['dot:#ffd36a', '#f4a37a', 'stripe:#ffd36a', '#fdf7ea', 'dot:#d8402e', '#ffe9a0'] }, // 笑点：大太阳
  { tint: [0.97, 1.0, 1.05], sky: 0xf0f6ff, hemi: 2.25, sun: 0xf3f7ff, sunI: 1.95, flags: ['dot:#cfe0ee', '#ffffff', 'stripe:#9fc8ee', '#e6eef5', 'dot:#7fa6c9', '#fdf7ea'] }, // 合照：雪天
  { tint: [0.93, 0.93, 0.95], sky: 0xf2f2f6, hemi: 2.05, sun: 0xffffff, sunI: 2.05, flags: ['#e8584a', '#f4a37a', '#ffd36a', '#a9d8c0', '#9fc8ee', '#b9a2e0'] }, // 发布会：彩虹
  { tint: [0.84, 0.76, 0.68], sky: 0xffe4c8, hemi: 1.7, sun: 0xffcf98, sunI: 1.7, flags: ['dot:#f4a37a', '#ffd36a', 'stripe:#f0b25a', '#fdf0d3', 'dot:#d8402e', '#f6c88c'] }, // 许个愿：暗一点，烛光
  { tint: [1.04, 0.96, 0.95], sky: 0xfff0f2, hemi: 2.15, sun: 0xffe9dc, sunI: 2.0, flags: ['dot:#f2a9b9', '#d8402e', 'stripe:#f2a9b9', '#fdf7ea', 'dot:#ffd36a', 'gingham'] }, // 最后一页：彩纸和礼物
  { tint: [0.96, 0.9, 0.87], sky: 0xffe8e2, hemi: 1.95, sun: 0xffdcbc, sunI: 1.8, flags: ['stripe:#f2a9b9', '#fdf7ea', 'dot:#a9d8c0', '#f4a37a', 'stripe:#9fc8ee', '#ffd36a'] }, // 封底：傍晚
];
// 主题给了彩旗花色：每页用同一套，起点错开两面，翻页时彩旗还是会挨个翻面换花色
if (TH.flags) MOODS.forEach((m, n) => { m.flags = TH.flags.map((_, i) => TH.flags[(i + n * 2) % TH.flags.length]); });
const COL = { pink: '#f2a9b9', yellow: '#ffd36a', blue: '#9fc8ee', orange: '#f4a37a', mint: '#a9d8c0', red: '#d8402e', cream: '#fdf7ea', ink: '#2b2622' };

const tex = (c, rep = true) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
function speckle(g, w, h, n, a, seed) { rnd(seed); for (let i = 0; i < n; i++) { g.fillStyle = rnd() < 0.5 ? `rgba(255,255,255,${a * rnd()})` : `rgba(60,40,30,${a * 0.6 * rnd()})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); } }

// 格子布：2 × 2 格一个循环。半色格里有斜纹，整张有细的经纬线
function ginghamTile(P) {
  const S = 512, h = S / 2, c = cv(S, S), g = c.getContext('2d');
  g.fillStyle = P.a; g.fillRect(0, 0, S, S); g.fillStyle = P.b; g.fillRect(0, 0, h, S); g.fillRect(0, 0, S, h);
  for (const [x, y, k] of [[0, h, 1], [h, 0, -1]]) { g.save(); g.beginPath(); g.rect(x, y, h, h); g.clip(); g.strokeStyle = P.a; g.globalAlpha = 0.55; g.lineWidth = 4; for (let i = -h; i < h * 2; i += 12) { g.beginPath(); g.moveTo(x + i, y); g.lineTo(x + i + k * h, y + h); g.stroke(); } g.restore(); }
  g.fillStyle = P.c; g.fillRect(0, 0, h, h);
  for (let i = 0; i < S; i += 4) { g.fillStyle = i % 8 ? 'rgba(255,255,255,0.10)' : 'rgba(40,50,60,0.035)'; g.fillRect(i, 0, 1.5, S); g.fillRect(0, i, S, 1.5); }
  speckle(g, S, S, 900, 0.10, 11); return [c, 6.4];
}
// 切割垫：1 厘米细格，5 厘米粗格
function matTile(P) {
  const S = 640, c = cv(S, S), g = c.getContext('2d'), cm = S / 10; g.fillStyle = P.a; g.fillRect(0, 0, S, S); speckle(g, S, S, 2600, 0.07, 5);
  for (let i = 0; i < 10; i++) { const big = i % 5 === 0; g.fillStyle = big ? P.line : P.fine; const w = big ? 3 : 2; g.fillRect(i * cm - w / 2 + 2, 0, w, S); g.fillRect(0, i * cm - w / 2 + 2, S, w); }
  return [c, 10];
}
// 浅色橡木桌面：木板顺着 x 方向，每块宽 16 厘米，一张贴图 64 厘米见方、四块板。
// 木纹是顺着板走的细线（整数个波长，左右接得上），几处山形纹，板缝深一道、下沿亮一道，每排一个横向接缝
function woodTile(P) {
  const S = 1024, c = cv(S, S), g = c.getContext('2d'), PL = S / 4; rnd(31);
  const base = new THREE.Color(P.a);
  for (let r = 0; r < 4; r++) {
    const y0 = r * PL, k = 0.95 + rnd() * 0.08, col = base.clone().multiplyScalar(k);
    g.fillStyle = '#' + col.getHexString(); g.fillRect(0, y0, S, PL);
    // 大块的深浅
    for (let i = 0; i < 6; i++) { const x = rnd() * S, y = y0 + rnd() * PL, rx = 120 + rnd() * 260, a = 0.03 + rnd() * 0.04, dark = rnd() < 0.5;
      for (const ox of [-S, 0, S]) { const gr = g.createRadialGradient(x + ox, y, 0, x + ox, y, rx); gr.addColorStop(0, dark ? `rgba(120,80,40,${a})` : `rgba(255,244,222,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.save(); g.beginPath(); g.rect(0, y0, S, PL); g.clip(); g.fillRect(x + ox - rx, y - rx, rx * 2, rx * 2); g.restore(); } }
    // 顺纹
    g.save(); g.beginPath(); g.rect(0, y0, S, PL); g.clip(); g.lineCap = 'round';
    for (let i = 0; i < 70; i++) {
      const yc = y0 + rnd() * PL, A = rnd() * 7, k1 = 1 + Math.floor(rnd() * 3), f1 = rnd() * 6.28, A2 = rnd() * 2.5, k2 = 4 + Math.floor(rnd() * 5), f2 = rnd() * 6.28, dark = rnd() < 0.62;
      g.strokeStyle = dark ? `rgba(112,72,36,${0.05 + rnd() * 0.1})` : `rgba(255,246,228,${0.06 + rnd() * 0.1})`; g.lineWidth = 0.7 + rnd() * 2.2;
      g.beginPath(); for (let x = 0; x <= S; x += 8) { const y = yc + A * Math.sin(6.2832 * k1 * x / S + f1) + A2 * Math.sin(6.2832 * k2 * x / S + f2); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    }
    // 山形纹：一组套着的尖拱
    { const cx = rnd() * S, cy = y0 + PL * (0.3 + rnd() * 0.4), n = 6 + Math.floor(rnd() * 4);
      for (const ox of [-S, 0, S]) for (let j = 0; j < n; j++) { const w = 90 + j * 34, h = 10 + j * 7; g.strokeStyle = `rgba(110,70,34,${0.07 + rnd() * 0.06})`; g.lineWidth = 1 + rnd() * 1.4; g.beginPath(); g.moveTo(cx + ox - w * 1.6, cy + h * 1.1); g.quadraticCurveTo(cx + ox - w * 0.5, cy + h, cx + ox, cy - h * 0.4 - j * 2); g.quadraticCurveTo(cx + ox + w * 0.5, cy + h, cx + ox + w * 1.6, cy + h * 1.1); g.stroke(); } }
    // 导管：顺纹的短小凹点
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(96,60,28,${0.05 + rnd() * 0.07})`; g.fillRect(rnd() * S, y0 + rnd() * PL, 2 + rnd() * 6, 1); }
    g.restore();
    // 板缝和这一排的横向接缝
    g.fillStyle = 'rgba(86,56,28,0.34)'; g.fillRect(0, y0, S, 2); g.fillStyle = 'rgba(255,246,228,0.32)'; g.fillRect(0, y0 + 2, S, 1.2);
    const jx = 80 + rnd() * (S - 160); g.fillStyle = 'rgba(86,56,28,0.3)'; g.fillRect(jx, y0, 2, PL); g.fillStyle = 'rgba(255,246,228,0.25)'; g.fillRect(jx + 2, y0, 1, PL);
  }
  speckle(g, S, S, 3000, 0.05, 7); return [c, 64];
}
// 胶带、彩旗共用的花纹
function pattern(kind, w = 256, h = 64) {
  const c = cv(w, h), g = c.getContext('2d'), s = 32;
  if (kind === 'gingham') { g.fillStyle = '#fbf3ef'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(214,58,58,0.5)'; for (let x = 0; x < w; x += s * 2) g.fillRect(x, 0, s, h); for (let y = 0; y < h; y += s * 2) g.fillRect(0, y, w, s); }
  else if (kind.startsWith('dot:')) { g.fillStyle = kind.slice(4); g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.75)'; for (let j = 0, y = 16; y < h; j++, y += 32) for (let x = j % 2 ? 0 : 16; x <= w; x += 32) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } }
  else if (kind.startsWith('stripe:')) { g.fillStyle = kind.slice(7); g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.45)'; for (let x = -h; x < w + h; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 12, 0); g.lineTo(x + 12 - h, h); g.lineTo(x - h, h); g.fill(); } }
  else { g.fillStyle = kind; g.fillRect(0, 0, w, h); }
  speckle(g, w, h, w * h / 160, 0.16, 9); return c;
}
// 主题图案的剪纸（冬青、花、叶子、车票……）：彩色卡纸剪出来，白边
function motifCut(kind, color) {
  const S = 384, c = cv(S, S), g = c.getContext('2d'), parts = motifParts(kind, S * 0.86, color), all = new Path2D(); parts.forEach(([q]) => all.addPath(q));
  g.translate(S / 2, S / 2); g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = '#fffdf8'; g.lineWidth = S * 0.05; g.stroke(all); g.fill(all);
  for (const [q, col] of parts) { g.fillStyle = col; g.fill(q); }
  return c;
}
// 剪纸雪花：六角折起来剪一剪再打开
function snowflakeArt(seed) {
  const S = 384, c = cv(S, S), g = c.getContext('2d'); rnd(seed); const R = S * 0.48;
  g.translate(S / 2, S / 2); g.fillStyle = '#ffffff';
  const tip = 0.62 + rnd() * 0.16;
  g.beginPath(); for (let i = 0; i < 24; i++) { const r = [R, R * (tip + 0.12), R * tip, R * (tip + 0.12)][i % 4], a = i * PI / 12; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill();
  g.globalCompositeOperation = 'destination-out';
  const r1 = 0.2 + rnd() * 0.06, r2 = 0.42 + rnd() * 0.08, w1 = 0.05 + rnd() * 0.04, w2 = 0.08 + rnd() * 0.05, kind = seed % 3;
  for (let i = 0; i < 6; i++) {
    g.save(); g.rotate(i * PI / 3);
    // 折线上剪掉的菱形
    for (const [r, w, l] of [[r1, w1, 0.12], [r2, w2, 0.14], [0.74, 0.045, 0.1]]) { g.beginPath(); g.moveTo(R * (r - l), 0); g.lineTo(R * r, R * w); g.lineTo(R * (r + l), 0); g.lineTo(R * r, -R * w); g.closePath(); g.fill(); }
    g.rotate(PI / 6);
    if (kind === 0) { g.beginPath(); g.moveTo(R * 0.24, 0); g.lineTo(R * 0.46, R * 0.07); g.lineTo(R * 0.4, 0); g.lineTo(R * 0.46, -R * 0.07); g.closePath(); g.fill(); }
    else if (kind === 1) { g.beginPath(); g.arc(R * 0.38, 0, R * 0.075, 0, 7); g.fill(); }
    else { g.beginPath(); g.moveTo(R * 0.28, 0); g.lineTo(R * 0.4, R * 0.1); g.lineTo(R * 0.5, 0); g.lineTo(R * 0.4, -R * 0.1); g.closePath(); g.fill(); }
    g.restore();
    for (const sg of [-1, 1]) { g.save(); g.rotate(i * PI / 3 + sg * PI / 12); g.beginPath(); g.moveTo(R, sg * -R * 0.02); g.lineTo(R * 0.52, 0); g.lineTo(R, sg * R * 0.13); g.closePath(); g.fill(); g.restore(); }
  }
  return c;
}

// 纹饰桌布：w × h 厘米，每厘米 24 像素。外圈是镂空花边（扇形边 + 一排小孔），往里一道刺绣边框，中间菱格，格子中间印主题图案。
// 叠过的折痕横竖各一道。图案颜色跟主题走（TH.motif / motifColor）
function clothArt(wcm, hcm) {
  const k = 24, w = Math.round(wcm * k), h = Math.round(hcm * k), c = cv(w, h), g = c.getContext('2d');
  const ink = TH.motifColor || '#2f6b4f', base = '#f8f2e4', r = 0.9 * k, e = r * 1.15; // 扇形半径、扇形圆心离边的距离
  // 底布 + 扇形边
  g.fillStyle = base; g.fillRect(e, e, w - 2 * e, h - 2 * e);
  const nx = Math.round((w - 2 * e) / (2 * r)), ny = Math.round((h - 2 * e) / (2 * r)), sx = (w - 2 * e) / nx, sy = (h - 2 * e) / ny;
  for (let i = 0; i <= nx; i++) for (const y of [e, h - e]) { g.beginPath(); g.arc(e + i * sx, y, r, 0, 7); g.fill(); }
  for (let j = 0; j <= ny; j++) for (const x of [e, w - e]) { g.beginPath(); g.arc(x, e + j * sy, r, 0, 7); g.fill(); }
  // 织纹
  for (let i = 0; i < Math.max(w, h); i += 3) { g.fillStyle = i % 6 ? 'rgba(255,255,255,0.18)' : 'rgba(90,70,40,0.035)'; g.fillRect(i, 0, 1, h); g.fillRect(0, i, w, 1); }
  // 花边：一排镂空小孔、一圈细刺绣线
  g.save(); g.globalCompositeOperation = 'destination-out';
  const hole = (x, y, rr) => { g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); };
  for (let i = 0; i <= nx; i++) for (const y of [e, h - e]) hole(e + i * sx, y, r * 0.3);
  for (let j = 0; j <= ny; j++) for (const x of [e, w - e]) hole(x, e + j * sy, r * 0.3);
  for (let i = 0; i < nx; i++) for (const y of [e + r * 0.15, h - e - r * 0.15]) { g.beginPath(); g.ellipse(e + (i + 0.5) * sx, y, r * 0.42, r * 0.17, 0, 0, 7); g.fill(); }
  for (let j = 0; j < ny; j++) for (const x of [e + r * 0.15, w - e - r * 0.15]) { g.beginPath(); g.ellipse(x, e + (j + 0.5) * sy, r * 0.17, r * 0.42, 0, 0, 7); g.fill(); }
  g.restore();
  const stitch = (x0, y0, x1, y1, lw = 0.09 * k, a = 0.75) => { g.save(); g.strokeStyle = ink; g.globalAlpha = a; g.lineWidth = lw; g.setLineDash([0.32 * k, 0.2 * k]); g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.restore(); };
  const box = (m, lw, a) => { stitch(m, m, w - m, m, lw, a); stitch(w - m, m, w - m, h - m, lw, a); stitch(w - m, h - m, m, h - m, lw, a); stitch(m, h - m, m, m, lw, a); };
  box(e + r * 0.9, 0.06 * k, 0.5);
  // 刺绣边框：两道线，中间一圈小图案
  const b0 = 3.4 * k, b1 = 6.2 * k; box(b0, 0.1 * k, 0.8); box(b1, 0.1 * k, 0.8);
  const motif = (x, y, size, rot = 0, a = 1) => { const parts = motifParts(TH.motif || 'holly', size, ink); g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = a; for (const [q, col] of parts) { g.fillStyle = col; g.fill(q); } g.restore(); };
  const mid = (b0 + b1) / 2, step = 4.2 * k;
  for (let x = b1 + step / 2; x < w - b1; x += step) { motif(x, mid, 2.1 * k, 0, 0.85); motif(x, h - mid, 2.1 * k, PI, 0.85); }
  for (let y = b1 + step / 2; y < h - b1; y += step) { motif(mid, y, 2.1 * k, -HALF, 0.85); motif(w - mid, y, 2.1 * k, HALF, 0.85); }
  for (const [x, y] of [[mid, mid], [w - mid, mid], [mid, h - mid], [w - mid, h - mid]]) { g.save(); g.fillStyle = ink; g.globalAlpha = 0.8; g.translate(x, y); g.rotate(PI / 4); g.fillRect(-0.5 * k, -0.5 * k, k, k); g.restore(); }
  // 中间：菱格（刺绣虚线），格子中间印图案，交点一朵四点小花
  g.save(); g.beginPath(); g.rect(b1 + 0.3 * k, b1 + 0.3 * k, w - 2 * b1 - 0.6 * k, h - 2 * b1 - 0.6 * k); g.clip();
  const L = 8 * k, cx = w / 2, cy = h / 2, n = Math.ceil(Math.max(w, h) / L) + 2;
  for (let i = -n; i <= n; i++) { stitch(cx + i * L - h, cy - h, cx + i * L + h, cy + h, 0.07 * k, 0.3); stitch(cx + i * L + h, cy - h, cx + i * L - h, cy + h, 0.07 * k, 0.3); }
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
    const x = cx + (i + j) * L / 2, y = cy + (j - i) * L / 2; if (x < 0 || x > w || y < 0 || y > h) continue;
    g.fillStyle = ink; g.globalAlpha = 0.4; for (let q = 0; q < 4; q++) { const a = q * HALF; g.beginPath(); g.arc(x + Math.cos(a) * 0.28 * k, y + Math.sin(a) * 0.28 * k, 0.16 * k, 0, 7); g.fill(); }
    motif(x + L / 2, y, 2.6 * k, ((i + j) % 2) * 0.35 - 0.17, 0.34);
  }
  g.restore();
  // 叠过的折痕
  for (const [x0, y0, x1, y1] of [[w / 2, 0, w / 2, h], [0, h / 2, w, h / 2], [w / 4, 0, w / 4, h], [w * 3 / 4, 0, w * 3 / 4, h]]) {
    const lin = g.createLinearGradient(x0 - (y1 - y0 ? 6 : 0), y0 - (x1 - x0 ? 6 : 0), x0 + (y1 - y0 ? 6 : 0), y0 + (x1 - x0 ? 6 : 0));
    lin.addColorStop(0, 'rgba(120,100,70,0)'); lin.addColorStop(0.45, 'rgba(120,100,70,0.07)'); lin.addColorStop(0.55, 'rgba(255,255,255,0.22)'); lin.addColorStop(1, 'rgba(255,255,255,0)');
    g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = lin; y1 - y0 ? g.fillRect(x0 - 6, 0, 12, h) : g.fillRect(0, y0 - 6, w, 12); g.restore();
  }
  g.save(); g.globalCompositeOperation = 'source-atop'; speckle(g, w, h, w * h / 220, 0.08, 13); g.restore();
  return c;
}
// 回忆：拍立得（照片 + 手写一行）、车票、便签。每厘米 40 像素
const HAND = '"Hand", "Kaiti SC", "STKaiti", "KaiTi", serif';
function fitText(g, text, maxW, px, font) { let s = px; do { g.font = `${s}px ${font}`; s -= 1; } while (g.measureText(text).width > maxW && s > 8); }
function polaroidArt(img, crop, text) {
  const k = 40, W = 8.8, H = 10.6, c = cv(W * k, H * k), g = c.getContext('2d');
  g.fillStyle = '#fdfbf5'; g.fillRect(0, 0, W * k, H * k); speckle(g, W * k, H * k, 500, 0.06, 21);
  const P = 0.6 * k, S = 7.6 * k; g.fillStyle = '#2b2622'; g.fillRect(P, P, S, S);
  if (img) { let [sx, sy, sw, sh] = crop || [0, 0, img.width, img.height]; const m = Math.min(sw, sh); sx += (sw - m) / 2; sy += (sh - m) / 2; g.drawImage(img, sx, sy, m, m, P, P, S, S); }
  const gl = g.createLinearGradient(P, P, P + S, P + S); gl.addColorStop(0, 'rgba(255,255,255,0.12)'); gl.addColorStop(0.5, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.fillRect(P, P, S, S);
  if (text) { g.fillStyle = '#3a3530'; g.textAlign = 'center'; g.textBaseline = 'middle'; fitText(g, text, S, 0.62 * k, HAND); g.fillText(text, W * k / 2, P + S + 1.25 * k); }
  return [c, W, H];
}
function ticketArt([big, small], color) {
  const k = 40, W = 9.4, H = 4.2, c = cv(W * k, H * k), g = c.getContext('2d'), stub = 2.4 * k;
  g.fillStyle = color; g.beginPath(); g.roundRect ? g.roundRect(0, 0, W * k, H * k, 0.25 * k) : g.rect(0, 0, W * k, H * k); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.22)'; for (let x = -H * k; x < W * k; x += 0.5 * k) { g.fillRect(x, 0, 0.08 * k, H * k); }
  g.globalCompositeOperation = 'destination-out'; for (let y = 0.3 * k; y < H * k; y += 0.42 * k) { g.beginPath(); g.arc(W * k - stub, y, 0.09 * k, 0, 7); g.fill(); }
  for (const y of [0, H * k]) { g.beginPath(); g.arc(W * k - stub, y, 0.32 * k, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#fffaf0'; g.fillRect(0.45 * k, 0.45 * k, W * k - stub - 0.9 * k, 0.12 * k);
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fffaf0';
  fitText(g, big || '', W * k - stub - 1 * k, 0.78 * k, '"Songti SC", "STSong", serif'); g.font = g.font.replace(/^/, '700 '); g.fillText(big || '', 0.5 * k, 2.05 * k);
  fitText(g, small || '', W * k - stub - 1 * k, 0.5 * k, '"PingFang SC", sans-serif'); g.globalAlpha = 0.85; g.fillText(small || '', 0.5 * k, 3.15 * k); g.globalAlpha = 1;
  g.save(); g.translate(W * k - stub / 2, H * k / 2); g.rotate(-HALF); g.textAlign = 'center'; g.font = `600 ${0.42 * k}px "PingFang SC", sans-serif`; g.globalAlpha = 0.9; g.fillText('ADMIT ONE', 0, 0.15 * k); g.restore();
  speckle(g, W * k, H * k, 300, 0.12, 23); return [c, W, H];
}
function noteArt(text) {
  const k = 40, W = 9, H = 6.2, c = cv(W * k, H * k), g = c.getContext('2d');
  g.fillStyle = '#fff4b8'; g.fillRect(0, 0, W * k, H * k); g.fillStyle = 'rgba(160,120,30,0.12)'; g.fillRect(0, 0, W * k, 0.9 * k);
  g.strokeStyle = 'rgba(120,150,200,0.35)'; g.lineWidth = 1.5; for (let y = 2.2 * k; y < H * k - 0.4 * k; y += 1.1 * k) { g.beginPath(); g.moveTo(0.5 * k, y); g.lineTo(W * k - 0.5 * k, y); g.stroke(); }
  g.fillStyle = '#2f3a5a'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  const words = [...(text || '')], lines = [''], max = W * k - 1.2 * k; g.font = `${0.66 * k}px ${HAND}`;
  for (const ch of words) { if (g.measureText(lines[lines.length - 1] + ch).width > max) lines.push(''); lines[lines.length - 1] += ch; }
  lines.slice(0, 4).forEach((l, i) => g.fillText(l, 0.6 * k, 2.05 * k + i * 1.1 * k));
  speckle(g, W * k, H * k, 300, 0.07, 25); return [c, W, H];
}

export function buildDesk({ scene, name = 'oak', touch = false, W, D, sound, renderer, showFlags = true, showProps = true }) {
  const P = DESKS[name] || DESKS.oak, root = new THREE.Group(); scene.add(root);
  const flagsGroup = new THREE.Group(); flagsGroup.visible = showFlags; root.add(flagsGroup);
  const propsGroup = new THREE.Group(); propsGroup.visible = showProps; root.add(propsGroup);
  const clickable = [];
  // 折叠屏的 Safari 侧栏旁边：桌面、彩旗、道具在一段距离里慢慢变成网页底色，和侧栏接上。书不受影响。
  // edge：x 从哪开始变，y 到哪变完（画布像素，从左往右数）；平时在屏幕外面，不起作用
  const far = new THREE.Color(P.far).convertLinearToSRGB(), U = { far: { value: far.clone() }, tint: { value: new THREE.Color(1, 1, 1) }, edge: { value: new THREE.Vector2(1e6, 2e6) } };
  const DUO = !!(typeof window !== 'undefined' && window.__under?.duo); // 只在折叠屏上加这一段，别的设备用的还是原来的材质
  const EDGE = !DUO ? '' : 'float ek = clamp((gl_FragCoord.x - uEdge.x) / (uEdge.y - uEdge.x), 0., 1.); gl_FragColor.rgb = mix(gl_FragColor.rgb, uFar, ek * ek * (3. - 2. * ek));';
  const fade = (sh) => { sh.uniforms.uFar = U.far; sh.uniforms.uEdge = U.edge; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uFar; uniform vec2 uEdge;').replace('#include <dithering_fragment>', '#include <dithering_fragment>\n' + EDGE); };
  const lam = (o) => { const m = new THREE.MeshLambertMaterial(o); if (DUO) m.onBeforeCompile = fade; return m; };
  function setEdge(side, w, len) { if (side > 0) U.edge.value.set(w - len, w); else if (side < 0) U.edge.value.set(len, 0); else U.edge.value.set(1e6, 2e6); }
  const add = (geo, mat, parent = root, cast = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };

  // ---- 桌面：一整块，远处过渡成纯色（和网页背景同一个颜色，所以看不到边）
  let study = null; const STUDY = P.kind === 'study'; if (STUDY) flagsGroup.visible = false;
  const [tile, cm] = P.kind === 'mat' ? matTile(P) : P.kind === 'wood' ? woodTile(P) : ginghamTile(P), SIZE = 520, gt = tex(tile); gt.repeat.set(SIZE / cm, SIZE / cm); gt.anisotropy = 16;
  const gm = lam({ map: gt });
  gm.onBeforeCompile = (sh) => {
    sh.uniforms.uFar = U.far; sh.uniforms.uTint = U.tint; sh.uniforms.uEdge = U.edge;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vDesk;').replace('#include <project_vertex>', '#include <project_vertex>\nvDesk = (modelMatrix * vec4(transformed, 1.0)).xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vDesk; uniform vec3 uFar; uniform vec3 uTint; uniform vec2 uEdge;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= uTint;')
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>\nfloat dr = length(vDesk - vec2(0., 2.)); gl_FragColor.rgb = mix(gl_FragColor.rgb, uFar, smoothstep(34., 105., dr)); ` + EDGE);
  };
  const ground = add(new THREE.PlaneGeometry(SIZE, SIZE), gm, root, false); ground.rotation.x = -HALF; ground.rotation.z = P.kind === 'gingham' ? 0.1 : 0.06; ground.position.y = STUDY ? -0.05 : -0.005;
  const flat = (o) => lam({ ...o, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); // 平铺在桌上的布、照片：往前挪一点，不和桌面打架
  if (P.cloth) { const CW = 72, CH = 52, m = add(new THREE.PlaneGeometry(CW, CH).rotateX(-HALF), flat({ map: tex(clothArt(CW, CH), false), alphaTest: 0.5 }), root, false); m.position.set(0, 0.006, 1.2); m.rotation.y = 0.035; m.material.map.anisotropy = 16; }
  const memGroup = new THREE.Group(); root.add(memGroup);
  // 回忆：items 是 [{ img, crop, text } | { ticket: [大字, 小字] } | { note: '…' }]，按顺序放到书周围这几处，压一点在书底下
  function setMemories(items) {
    memGroup.clear();
    // 只放书的左右两边：书前面离镜头近、照片显得太大，还压在底栏上；书后面被彩旗挡着
    const spots = [[-26.6, -9.4, 0.22], [28.2, -9.8, -0.2], [-31.8, 3.2, -0.14], [31.6, 3.6, -1.32], [-23, 11.6, 0.1], [24.6, 12.4, -0.32]];
    const tcol = [TH.motifColor || '#2f6b4f', '#c0533a', '#3d5f7a'];
    items.slice(0, spots.length).forEach((it, i) => {
      const [art, w, h] = it.ticket ? ticketArt(it.ticket, tcol[i % tcol.length]) : it.note ? noteArt(it.note) : polaroidArt(it.img, it.crop, it.text);
      const mat = flat({ map: tex(art, false), alphaTest: 0.5 }); mat.polygonOffsetUnits = -3 - i;
      const m = add(new THREE.PlaneGeometry(w, h).rotateX(-HALF), mat, memGroup, false); const [x, z, ry] = spots[i]; m.position.set(x, 0.008 + i * 0.001, z); m.rotation.y = ry;
    });
  }

  // ---- 彩旗：一根线沿着桌子上边弯过去，三角旗朝着看书的人
  let flagMat = null; const flags = [], ropeZ = (x) => { const seg = 21, u = (((x + 10.5) % seg) + seg) % seg / seg; return -D / 2 - 7.8 + 3.4 * (1 - (2 * u - 1) ** 2) - Math.abs(x) * 0.03; };
  {
    const pts = []; for (let x = -63; x <= 63; x += 1.5) pts.push(new THREE.Vector3(x, 0.1, ropeZ(x)));
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.075, 5), lam({ color: '#fbf4e2' }), flagsGroup);
    const fw = 3.5, fh = 4.2, kinds = ['dot:' + COL.pink, COL.yellow, 'gingham', 'stripe:' + COL.blue, COL.cream, 'dot:' + COL.red, 'stripe:' + COL.mint];
    // 每面一种花色；正面朝上用 BackSide（三角形法线朝下），翻过来那面用 FrontSide。同一种花色只画一次
    const texCache = new Map(), matCache = new Map();
    flagMat = (k, up) => { const key = k + (up ? '^' : 'v'); if (!matCache.has(key)) { if (!texCache.has(k)) { const t = tex(pattern(k, 256, 256)); t.repeat.set(0.28, 0.28); texCache.set(k, t); } renderer?.initTexture(texCache.get(k)); matCache.set(key, lam({ map: texCache.get(k), side: up ? THREE.BackSide : THREE.FrontSide })); } return matCache.get(key); };
    const sh = new THREE.Shape(); sh.moveTo(-fw / 2, 0); sh.lineTo(fw / 2, 0); sh.lineTo(0.12, fh); sh.lineTo(-0.12, fh); sh.closePath();
    const fg = new THREE.ShapeGeometry(sh).rotateX(HALF).translate(0, 0, -0.25); // 形状的 y 变成 +z；往回挪一点，翻面时绕旗子自己的中线转
    const lipM = lam({ color: '#fffaf0', side: THREE.DoubleSide }), lip = new THREE.PlaneGeometry(fw + 0.1, 0.5).rotateX(-HALF);
    let i = 0, x = -60; rnd(17);
    while (x < 60) {
      const z = ropeZ(x), z2 = ropeZ(x + 0.5), g = new THREE.Group(); g.position.set(x, 0.14, z); g.rotation.y = -Math.atan2(z2 - z, 0.5); flagsGroup.add(g);
      const hinge = new THREE.Group(); g.add(hinge); const spin = new THREE.Group(); spin.position.z = 0.25; hinge.add(spin); const l = add(lip, lipM, hinge, false); l.position.set(0, 0.02, 0.2);
      const k = MOODS[0].flags[i % MOODS[0].flags.length], a = add(fg, flagMat(k, true), spin), b = add(fg, flagMat(k, false), spin);
      const rest = 0.05 + rnd() * 0.13; flags.push({ hinge, rest, th: rest, v: 0, x, z, i, spin, faces: [a, b], up: 0, ang: 0, av: 0, goal: 0, at: 0 }); i++; x += fw + 0.55;
    }
    // 线用纸胶带粘在桌上
    const tm = [lam({ map: tex(pattern('gingham', 128, 64)) }), lam({ color: COL.yellow }), lam({ color: COL.mint })];
    [-31.5, -10.5, 10.5, 31.5].forEach((ax, k) => { const m = add(new THREE.PlaneGeometry(3, 1.1).rotateX(-HALF), tm[k % 3], flagsGroup, false); m.position.set(ax, 0.2, ropeZ(ax) - 0.1); m.rotation.y = HALF * 0.8 + k * 0.3; });
  }

  // ---- 纸胶带卷
  const layers = (() => { const c = cv(256, 256), g = c.getContext('2d'); g.fillStyle = '#f4ead6'; g.fillRect(0, 0, 256, 256); for (let i = 60; i < 128; i += 3) { g.strokeStyle = `rgba(120,90,60,${0.08 + (i % 9) * 0.012})`; g.lineWidth = 1; g.beginPath(); g.arc(128, 128, i, 0, 7); g.stroke(); } return c; })();
  function roll(kind, tint, x, z, { R = 2.3, r = 1.45, h = 1.5, y = 0, tail = 0, dir = 0, tilt = 0 } = {}) {
    const g = new THREE.Group(); g.position.set(x, y, z); propsGroup.add(g); const body = new THREE.Group(); body.rotation.y = dir; g.add(body);
    const t = tex(pattern(kind)); t.repeat.set(5, 1);
    add(new THREE.CylinderGeometry(R, R, h, 48, 1, true), lam({ map: t }), body).position.y = h / 2;
    const lt = tex(layers, false), ringG = new THREE.RingGeometry(r + 0.16, R, 48).rotateX(-HALF); add(ringG, lam({ map: lt, color: tint }), body).position.y = h;
    add(new THREE.RingGeometry(r, r + 0.17, 40).rotateX(-HALF), lam({ color: '#c9a777' }), body).position.y = h + 0.005;
    add(new THREE.CylinderGeometry(r, r, h, 40, 1, true), lam({ color: '#b8925f', side: THREE.BackSide }), body).position.y = h / 2;
    if (tail) { // 拉出来的一截：从卷的侧面切线方向出来，贴在桌上
      const n = 14, geo = new THREE.PlaneGeometry(tail, h, n, 1).rotateX(-HALF), p = geo.attributes.position;
      const tt = tex(pattern(kind)); tt.repeat.set(tail / 6, 1);
      for (let i = 0; i < p.count; i++) { const u = p.getX(i) / tail + 0.5, v = p.getZ(i) / h; p.setY(i, h * 0.5 * (1 - u) ** 3 * (0.5 - v) * 2 + 0.03); if (u > 0.999) p.setX(i, p.getX(i) + (i % 2 ? 0.25 : -0.1)); }
      geo.computeVertexNormals(); const m = add(geo, lam({ map: tt, side: THREE.DoubleSide }), body); m.position.set(tail / 2, 0, R + h * 0.1);
    }
    const o = { kind: 'roll', g, base: y, y: 0, v: 0, spin: 0, body, R, h }; body.traverse((m) => { if (m.isMesh) { m.userData.desk = o; clickable.push(m); } }); rolls.push(o); return o;
  }
  const rolls = [];
  const rTail = roll('gingham', '#f6d9d4', 0, 0, { tail: 6.5, dir: -0.5 });
  const rTop = roll(COL.yellow, '#ffe6a8', 0, 0, { R: 2.0, r: 1.3, h: 1.2, y: 1.4 }); // 叠在薄荷色那卷上面
  const rLow = roll('stripe:' + COL.mint, '#cfe9db', 0, 0, { R: 2.25, r: 1.4, h: 1.4 }); rLow.on = rTop;
  const rPink = roll('dot:' + COL.pink, '#f9d0d8', 0, 0, { R: 2.1, r: 1.35, h: 1.3, tail: 4.6, dir: 0.35 });

  // ---- 铅笔
  let pencil;
  {
    const g = new THREE.Group(); g.position.y = 0.42; propsGroup.add(g); const b = new THREE.Group(); b.rotation.z = HALF; g.add(b);
    const seg = (r0, r1, len, y, color, n = 6) => { const m = add(new THREE.CylinderGeometry(r0, r1, len, n), lam({ color, flatShading: true }), b); m.position.y = y; m.rotation.y = PI / 6; return m; };
    seg(0.42, 0.42, 13, 0, COL.red); seg(0.11, 0.42, 1.6, 7.3, '#ecd0a0', 12); seg(0.02, 0.115, 0.45, 8.3, '#33302e', 10); seg(0.44, 0.44, 0.9, -6.9, '#d9cfbd', 16); seg(0.4, 0.4, 0.9, -7.8, COL.pink, 16);
    const o = { kind: 'roll', pencil: true, g, base: 0.42, y: 0, v: 0, spin: 0, body: b }; b.traverse((m) => { if (m.isMesh) { m.userData.desk = o; clickable.push(m); } }); rolls.push(o); pencil = o;
    // 笔杆朝上的那一面烫一行金字
    const c = cv(512, 32), q = c.getContext('2d'); q.fillStyle = '#f3cf7d'; q.font = '700 24px "Iowan Old Style", Baskerville, Georgia, serif'; q.textBaseline = 'middle'; q.fillText('HB', 8, 17); q.fillRect(56, 15, 120, 2.5); q.fillText('✦', 188, 17); q.fillRect(222, 15, 280, 2.5);
    const pm = add(new THREE.PlaneGeometry(6.4, 0.4).rotateX(-HALF), lam({ map: tex(c, false), transparent: true, depthWrite: false }), g, false); pm.position.set(-2.6, 0.385, 0);
  }

  // ---- 轻的东西：剪纸雪花、碎纸。会被风带起来
  const bits = [];
  function bit(m, x, z, mass, r) { m.position.set(x, 0.03, z); propsGroup.add(m); const o = { kind: 'bit', m, x, z, hx: x, hz: z, y: 0.03, vx: 0, vy: 0, vz: 0, ry: m.rotation.y, wr: 0, tx: 0, tz: 0, mass, r, rest: true }; m.userData.desk = o; m.traverse((q) => { q.userData.desk = o; if (q.isMesh) clickable.push(q); }); bits.push(o); return o; }
  // 打开后还留着折痕：12 瓣一高一低
  function flakeGeo(R) { const g = new THREE.CircleGeometry(R, 12, PI / 12).rotateX(-HALF), p = g.attributes.position; for (let i = 1; i < p.count; i++) p.setY(i, i % 2 ? 0.2 * R / 2.5 : 0.02); p.setY(0, 0.14 * R / 2.5); const q = g.toNonIndexed(); q.computeVertexNormals(); return q; }
  const flakeM = TH.motif === 'flake' ? [3, 7, 11].map((s) => lam({ map: tex(snowflakeArt(s), false), alphaTest: 0.5, side: THREE.DoubleSide, color: '#ffffff' }))
    : [TH.motifColor, TH.confetti[0], TH.confetti[1]].map((col) => lam({ map: tex(motifCut(TH.motif, col), false), alphaTest: 0.5, side: THREE.DoubleSide, color: '#ffffff' }));
  // 每样东西两套位置：横着看（书的左右两边）和手机竖着看（书的上面、下面）。[x, z, 转多少]
  const cuts = [[2.6, [-31.4, 5.4], [-13.6, -29.4]], [2.0, [22.4, 12.4], [15.6, 16.6]], [2.4, [32.6, 6.2], [-17.2, 29.6]], [1.8, [-22.9, 12.6], [16.4, 32.2]], [2.2, [-34, -14], [12.6, -36]]];
  cuts.forEach(([R, w, p], i) => { const m = new THREE.Mesh(flakeGeo(R), flakeM[i % 3]); m.castShadow = m.receiveShadow = true; m.rotation.y = i * 1.7; bit(m, w[0], w[1], 1.3, R).spots = [w, p]; });
  { // 碎纸：几小撮，都在胶带和贴纸张旁边，像刚剪完
    const cols = TH.flags ? [...TH.confetti, COL.cream] : [COL.pink, COL.yellow, COL.blue, COL.orange, COL.red, COL.mint, COL.cream], mats = cols.map((c) => lam({ color: c, side: THREE.DoubleSide }));
    const shape = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return new THREE.ShapeGeometry(s).rotateX(-HALF); };
    const geos = [shape([[-0.5, -0.4], [0.55, -0.3], [0, 0.6]]), shape([[-0.9, -0.16], [0.9, -0.2], [0.85, 0.18], [-0.9, 0.2]]), new THREE.CircleGeometry(0.42, 16).rotateX(-HALF), shape([[-0.45, -0.4], [0.4, -0.45], [0.5, 0.38], [-0.4, 0.42]])];
    rnd(29);
    [[[-13.4, 15.4], [-3, 17.4]], [[-12.6, 16.7], [-1.6, 18.2]], [[-14.2, 17.8], [-3.6, 18.8]], [[-21.4, 14.9], [-15.6, 16.4]], [[-21.2, 1.6], [-16.8, 17.6]], [[22, 4.4], [17.2, 18.4]], [[23.3, 3.7], [16.6, 31]], [[21.6, 9.4], [14.6, 31.6]], [[27.8, 11.4], [-13, 28.8]], [[-11.2, 18.2], [-11.8, 29.6]], [[-21.9, 9.6], [-4, -25.6]], [[-8, -16.3], [-8, -16.3]], [[5, -16.8], [5, -16.8]], [[7.2, -16.2], [7.2, -16.2]]]
      .forEach(([w, p]) => { const m = new THREE.Mesh(pickOf(geos), pickOf(mats)); m.castShadow = m.receiveShadow = true; m.rotation.y = rnd() * 6.28; const k = 0.8 + rnd() * 0.5; m.scale.set(k, 1, k); bit(m, w[0], w[1], 0.6 + rnd() * 0.5, 0.5).spots = [w, p]; });
  }
  rTail.spots = [[-24.4, 4.6, -0.2], [-14.2, 34.2, 0.2]]; rLow.spots = [[-17.4, 16.5, 0], [14.6, 35.6, 0]]; rTop.spots = [[-17.2, 16.3, 0.6], [14.8, 35.4, 0.6]]; rPink.spots = [[24.2, 7.0, 0], [15.2, -27.2, 0]]; pencil.spots = [[15.2, 16.5, 0.07], [2.4, -28.6, 0.1]]; pencil.g.scale.setScalar(0.86); pencil.base *= 0.86; pencil.shut = { '-1': 12.5 }; for (const o of [rLow, rTop]) o.shut = { '-1': 8.6, 1: -7 };
  rTail.g.rotation.order = rTop.g.rotation.order = 'YXZ';

  // ---- 位置。合着书的时候，封面那半边是空的：横着看，这一侧的东西往书边挪，封面一掀开就让到两边，正好不被压住；
  // 竖着看，书的上面、下面这些跟着镜头一起挪到书的正前方
  const movers = [], SHIFT = 10.5, TALL = 9.5; let tallNow = null, upNow = 0, closed = 0;
  function mover(o, set, k) { const m = { o, set, k: k || 4 + rnd() * 5, dx: 0, dz: 0 }; o.dx = 0; movers.push(m); if (tallNow !== null) lay(m); return o; }
  const goalX = (m) => { const [x, z] = away(m.o); if (seen && closed && m.o.wide && Math.sign(x) === -closed) return -closed * Math.max(0, 25.8 + m.o.half[0] - Math.abs(x)); /* 合着时纸条从这一侧伸出来，再让开一点 */ if (!tallNow && m.o.shut) return m.o.shut[closed] || 0; if (tallNow) return Math.abs(z) > D / 2 + 2 && closed ? -closed * TALL : 0; return Math.abs(x) > 20.5 && Math.abs(z) < 16.5 && Math.sign(x) === closed ? -closed * SHIFT : 0; };
  const goalZ = (m) => (tallNow && closed && m.o.low && P.kind === 'study' ? 17 : tallNow && !closed && m.o.low ? -upNow : 0); // 平板竖着、书翻开时，书下面那两样往上挪
  const put = (m) => m.set(m.o, m.dx, m.dz);
  for (const o of rolls) mover(o, (q, dx) => { q.g.position.x = q.x + dx; q.g.position.z = q.z; });
  for (const o of bits) mover(o, (q, dx) => { q.dx = dx; q.m.position.set(q.x + dx, q.y, q.z); });
  const away = (o) => { const [x, z, ry] = o.spots[tallNow ? 1 : 0]; if (tallNow || o.away) return [x, z, ry]; if (seen && o.wide && Math.abs(x) > 20.4) return beside(o, x, z, ry); return Math.abs(x) > 20.4 ? [x + Math.sign(x) * 4.2, z, ry] : Math.abs(z) > 14 && z > 0 ? [x, z + 3.4, ry] : [x, z, ry]; };
  // 横着看时信封、贴纸板放在书两边：离书、离屏幕边都留空。位置不够就竖过来、往远处放，再不够就缩小一点
  const BOOK_X = 21.6;
  function beside(o, x, z, ry) {
    const s = Math.sign(x), X = Math.min(Math.abs(x) + 4.2, seen(z) - o.wide); if (X - o.wide > BOOK_X + 0.4) { o.fit = 1; o.half = [o.wide, o.deep]; return [s * X, z, ry]; }
    const [z2, r2, w2] = o.slim, end = seen(z2); o.fit = Math.max(0.7, Math.min(1, (end - BOOK_X) / (2 * w2))); o.half = [w2 * o.fit, o.slim[3] * o.fit]; return [s * Math.max(BOOK_X + w2 * o.fit, Math.min(Math.abs(x) + 4.2, (BOOK_X + end) / 2)), z2, r2];
  }
  function lay(m) { m.o.fit = 1; if (m.o.wide) m.o.half = [m.o.wide, m.o.deep]; const o = m.o, [x, z, ry] = away(o); o.x = o.hx = x; o.z = o.hz = z; if (ry !== undefined && o.g) o.g.rotation.y = ry; if (o.wide) o.g.scale.setScalar(o.fit); o.lay?.(tallNow); m.dx = goalX(m); m.dz = goalZ(m); put(m); }
  // 换成横着或竖着的摆法（屏幕比例变了才动）
  // up：平板竖着时书下面的地方矮，书翻开以后信封和贴纸张往书那边挪这么多厘米，不压在底栏下面
  // see(z)：横着看时，离书脊多远还在屏幕里。信封和贴纸板按它往里收，不贴着屏幕边
  let seen = null, seen0 = 0;
  function arrange(tall, up = 0, see = null) { const s0 = see ? see(0) : 0; if (tall === tallNow && Math.abs(up - upNow) < 0.05 && Math.abs(s0 - seen0) < 0.1) return; tallNow = tall; upNow = up; seen = tall ? null : see; seen0 = s0; study?.arrange(tall); movers.forEach(lay); }
  function settle(c) { closed = c; for (const m of movers) { m.dx = goalX(m); m.dz = goalZ(m); put(m); } }

  // ---- 风、戳一下
  if (STUDY) { for (const o of rolls) o.g.visible = false; for (const o of bits) o.m.visible = false; clickable.length = 0; study = buildStage({ root, touch, renderer }); ground.visible = false; }

  let t = 0;
  const clear = (o) => Math.abs(o.x + o.dx) > W + 1.6 || Math.abs(o.z) > D / 2 + 1.6;
  function toss(o, vy, dx, dz) { o.rest = false; o.vy = vy / o.mass; o.vx = dx / o.mass; o.vz = dz / o.mass; o.wr = (rnd() - 0.5) * 9 / o.mass; o.tx = (rnd() - 0.5) * 5; o.tz = (rnd() - 0.5) * 5; }
  // 书页落在 side 这一侧（-1 左 +1 右），风从页边往外吹；离得越近越明显，已经被吹远的就少走一点
  function wind(side, power) {
    for (const o of bits) {
      const ex = side > 0 ? Math.max(0, o.x - W) : Math.max(0, -W - o.x), ez = Math.max(0, Math.abs(o.z) - D / 2), d = Math.hypot(ex, ez); if (side * o.x < -2 || d > 16) continue;
      const f = power * Math.exp(-d / 9), l = Math.hypot(ex, ez) || 1, off = Math.hypot(o.x - o.hx, o.z - o.hz), k = Math.max(0, 1 - off / 3);
      if (f > 0.08) toss(o, 13 * f + rnd() * 7 * f, (side * ex / l * 9 * k + (o.hx - o.x) * 1.5) * f + (rnd() - 0.5) * 2 * f, (Math.sign(o.z) * ez / l * 9 * k + (o.hz - o.z) * 1.5) * f);
    }
    for (const fl of flags) { const d = Math.hypot(fl.x - side * W / 2, (fl.z + D / 2) * 0.7); fl.v += power * 7 * Math.exp(-d / 12) * (0.7 + rnd() * 0.6); }
  }
  // Clawd 落在桌上：附近的碎纸、雪花被震起来，离得越近越高
  function stomp(x, z, power) {
    for (const o of bits) { const px = o.m.position.x, d = Math.hypot(px - x, o.z - z); if (d > 4.5) continue; const f = power * (1 - d / 4.5); if (f > 0.05) toss(o, 10 * f + rnd() * 4 * f, (px - x) / (d || 1) * 4 * f, (o.z - z) / (d || 1) * 4 * f); }
  }
  // 换景。dir：往后翻 +1，往回翻 -1（彩旗的波顺着翻页的方向走）；now：直接换好，不要过渡
  const _c = new THREE.Color(), lin = (rgb) => new THREE.Color().setRGB(rgb[0], rgb[1], rgb[2], THREE.SRGBColorSpace);
  const mood = { n: -1, at: 0, k: 1, from: null, to: null, cur: { tint: [1, 1, 1], sky: new THREE.Color(MOODS[0].sky), sun: new THREE.Color(MOODS[0].sun), hemi: MOODS[0].hemi, sunI: MOODS[0].sunI }, flipping: 0, cssAt: -1 };
  function setMood(n, dir = 1, now = false) {
    const M = MOODS[Math.max(0, Math.min(MOODS.length - 1, n))]; if (n === mood.n) return;
    const first = mood.n < 0; mood.n = n; mood.at = t;
    for (const j of [n + 1, n - 1]) for (const k of MOODS[j]?.flags || []) if (!ready.has(k)) { ready.add(k); prep.push(k); }
    mood.from = { tint: [...mood.cur.tint], sky: mood.cur.sky.clone(), sun: mood.cur.sun.clone(), hemi: mood.cur.hemi, sunI: mood.cur.sunI };
    mood.to = { tint: M.tint, sky: new THREE.Color(M.sky), sun: new THREE.Color(M.sun), hemi: M.hemi, sunI: M.sunI }; mood.k = now ? 1 : 0;
    const x0 = Math.min(...flags.map((f) => f.x)), x1 = Math.max(...flags.map((f) => f.x));
    for (const f of flags) {
      const kind = M.flags[f.i % M.flags.length];
      if (now || first) { f.faces[f.up].material = flagMat(kind, f.up === 0); continue; }
      const hide = 1 - f.up; f.faces[hide].material = flagMat(kind, hide === 0); f.up = hide; f.goal += PI;
      f.at = t + 0.1 + (dir >= 0 ? x1 - f.x : f.x - x0) * 0.005; mood.flipping++;
    }
    applyMood(mood.k);
  }
  function applyMood(k) {
    const a = mood.from, b = mood.to, e = k * k * (3 - 2 * k), c = mood.cur;
    for (let j = 0; j < 3; j++) c.tint[j] = a.tint[j] + (b.tint[j] - a.tint[j]) * e;
    c.sky.copy(a.sky).lerp(b.sky, e); c.sun.copy(a.sun).lerp(b.sun, e); c.hemi = a.hemi + (b.hemi - a.hemi) * e; c.sunI = a.sunI + (b.sunI - a.sunI) * e;
    U.tint.value.copy(lin(c.tint)); U.far.value.setRGB(far.r * c.tint[0], far.g * c.tint[1], far.b * c.tint[2]);
    // 网页的底色、手机状态栏的颜色跟着桌面远处的颜色走。只在过渡结束时改一次：改根上的变量要重算整页样式
    if (k >= 1) { mood.cssAt = t; _c.setRGB(Math.min(1, far.r * c.tint[0]), Math.min(1, far.g * c.tint[1]), Math.min(1, far.b * c.tint[2])); const hex = '#' + _c.getHexString(THREE.LinearSRGBColorSpace); document.documentElement.style.setProperty('--desk', hex); if (k >= 1) document.querySelector('meta[name=theme-color]')?.setAttribute('content', hex); }
  }
  // 把现在的光交给场景里的灯
  function light(hemiL, sunL) { hemiL.color.copy(mood.cur.sky); hemiL.intensity = mood.cur.hemi; sunL.color.copy(mood.cur.sun); sunL.intensity = mood.cur.sunI; }
  const busy = () => mood.k < 1 || mood.flipping > 0;
  // 下一页、上一页的彩旗花色提前画好：翻页停下 2.5 秒以后，每帧画一张，翻页那一刻就不用再画
  const ready = new Set(), prep = [];
  function prepOne() { if (!prep.length || busy() || t - mood.at < 2.5) return; const k = prep.shift(); flagMat(k, true); flagMat(k, false); }
  // 胶带卷：Clawd 撞上会被弹开，也能站在卷的顶上。返回现在的位置（隐藏周边装扮时返回空）
  const solids = () => (propsGroup.visible ? rolls.filter((o) => !o.pencil && o.g.visible).map((o) => ({ o, x: o.g.position.x, z: o.g.position.z, R: o.R, top: o.g.position.y + o.h })).sort((a, b) => b.top - a.top) : []);
  function setDecor({ flags: f, props: p } = {}) {
    if (typeof f === 'boolean') flagsGroup.visible = f && !STUDY;
    if (typeof p === 'boolean') propsGroup.visible = p;
  }
  function bump(o, k) { o.v = Math.max(o.v, 3 + 5 * k); o.spin += (rnd() - 0.5) * 3 * k; if (o.on) o.on.v = Math.max(o.on.v, 4 + 6 * k); }
  function poke(o) {
    if (o.kind === 'bit') toss(o, 13, (o.hx - o.x) * 2 + (rnd() - 0.5) * 5, (o.hz - o.z) * 2 + (rnd() - 0.5) * 5);
    else if (o.poke) return o.poke();
    else { o.v = 9; o.spin += 2.2; if (o.on) { o.on.v = 10.5; o.on.spin -= 1.4; } }
    sound?.({ size: o.kind === 'bit' ? 0.14 : 0.24, up: true });
  }
  function update(dt, c = 0) {
    t += dt; closed = c; if (tallNow === null) arrange(false);
    for (const o of bits) {
      if (o.rest) continue;
      o.vy -= 20 * dt; // 纸轻，落得慢
      o.vy *= Math.exp(-dt * 2.4); const dr = Math.exp(-dt * 1.8); o.vx *= dr; o.vz *= dr;
      const ox = o.x, oz = o.z; o.x += o.vx * dt; o.z += o.vz * dt; o.y += o.vy * dt; o.ry += o.wr * dt;
      if (!clear(o)) { o.x = ox; o.z = oz; o.vx *= -0.3; o.vz *= -0.3; }
      const air = Math.min(1, o.y / 1.2);
      o.m.rotation.set(Math.sin(t * 9 + o.hx) * 0.5 * air * Math.sign(o.tx), o.ry, Math.sin(t * 7 + o.hz) * 0.5 * air * Math.sign(o.tz));
      if (o.y <= 0.03) { o.y = 0.03; if (o.vy < -6) { o.vy *= -0.18; } else { o.vy = 0; } o.vx *= Math.exp(-dt * 9); o.vz *= Math.exp(-dt * 9); o.wr *= Math.exp(-dt * 9); if (Math.abs(o.vx) + Math.abs(o.vz) + Math.abs(o.vy) < 0.15) { o.rest = true; o.m.rotation.set(0, o.ry, 0); } }
      o.m.position.set(o.x + o.dx, o.y, o.z);
    }
    if (mood.k < 1) { mood.k = Math.min(1, mood.k + dt / 1.1); applyMood(mood.k); } else prepOne();
    if (mood.flipping) { // 每面旗子绕自己的中线翻过去，翻的时候往上抬，不穿到桌子里；带一点回弹
      let n = 0;
      for (const f of flags) { if (f.ang === f.goal && !f.av) continue; if (t < f.at) { n++; continue; }
        f.av += (-110 * (f.ang - f.goal) - 13 * f.av) * dt; f.ang += f.av * dt;
        if (Math.abs(f.ang - f.goal) < 2e-3 && Math.abs(f.av) < 0.02) { f.ang = f.goal; f.av = 0; } else n++;
        f.spin.rotation.z = f.ang; f.spin.position.y = 1.78 * Math.abs(Math.sin(f.ang)) + 0.01; }
      mood.flipping = n;
    }
    for (const f of flags) { if (Math.abs(f.th - f.rest) < 1e-3 && Math.abs(f.v) < 1e-2) continue; f.v += (-70 * (f.th - f.rest) - 5 * f.v) * dt; f.th += f.v * dt; if (f.th < 0.02) { f.th = 0.02; f.v *= -0.3; } if (f.th > 1.1) { f.th = 1.1; f.v = 0; } f.hinge.rotation.x = -f.th; }
    for (const m of movers) {
      const d = goalX(m) - m.dx, e = goalZ(m) - m.dz; if (Math.abs(d) < 0.01 && Math.abs(e) < 0.01) { if (d || e) { m.dx += d; m.dz += e; put(m); } continue; }
      const f = 1 - Math.exp(-dt * m.k * (closed ? 0.45 : 1)), step = d * f; m.dx += step; m.dz += e * f; put(m);
      if (m.o.kind === 'bit') { m.o.ry += step * 0.11; m.o.m.rotation.y = m.o.ry; } else if (m.o.kind === 'roll' && !m.o.pencil) m.o.g.rotation.y -= step * 0.1;
    }
    for (const o of rolls) { if (!o.y && !o.v && Math.abs(o.spin) < 1e-3) continue; o.v -= 46 * dt; o.y += o.v * dt; if (o.y <= 0) { o.y = 0; o.v = o.v < -4 ? -o.v * 0.3 : 0; } o.g.rotation.y += o.spin * dt; o.spin *= Math.exp(-dt * 3); o.g.position.y = o.base + o.y; }
  }
  for (const f of flags) f.hinge.rotation.x = -f.th;
  // 界面颜色跟着桌面走
  const st = document.documentElement.style; st.setProperty('--desk', P.far); st.setProperty('--ink-on', P.ink); st.setProperty('--mute-on', P.mute); st.setProperty('--red-on', P.red);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', P.far);
  return { vista: study, root, P, update, settle, wind, poke, clickable, stomp, solids, bump, mood: setMood, light, busy, setDecor, setMemories, setEdge, arrange, kit: { group: propsGroup, lam, clickable, mover }, propsVisible: () => propsGroup.visible, uni: U }; // uni：主循环判断「画面变没变」时要看桌面着色器的两个颜色
}
