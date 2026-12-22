// 镭射贴纸的图：每个贴纸画两张，一张是印刷（颜色、白边、影子），一张是遮罩（哪里是箔，见 src/foil.js）。
// 图形都是圆、星、票、字这类几何的东西，现画，不带素材文件；插画贴纸（assets/stickers/）走 goldMask：把画里金黄色的地方挑出来烫金。
import B from '../content/book.js';
import { art, cv, TH, FONT, motifParts } from './content.js';

const PI = Math.PI, S = 384, C = S / 2, WHITE = '#fffdf8', INK = '#2b2622';
// 内置的镭射贴纸。顺序就是贴纸张上从左到右、从上到下的顺序
export const LASER = ['heart', 'disc', 'star', 'seal', 'motif', 'daisy', 'ticket', 'spark'];

// 页面上原来的星星、爱心、雪花，换成哪一种镭射贴纸；别的（像素爱心、蜡烛、「哈」）还是印刷的
export function laserFor(o) {
  if (o.kind === 'heart') return 'heart';
  if (o.kind === 'star') return { '#ffffff': 'spark', '#9fc8ee': 'daisy', '#d8402e': 'seal' }[o.color] || 'star';
  if (o.kind === 'flake') return ['motif', 'disc', 'ticket'][(o.slot || 0) % 3];
  return null;
}

const star = (n, r0, r1, rot = -PI / 2) => { const P = new Path2D(); for (let i = 0; i < n * 2; i++) { const a = rot + i * PI / n, r = i % 2 ? r1 : r0; P[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } P.closePath(); return P; };
// 往白里调：颜色太深，彩虹就看不出来
const pale = (hex, k) => { const n = parseInt(hex.slice(1), 16); return `rgb(${[n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (255 - v) * k)).join(',')})`; };
const round = (r) => { const P = new Path2D(); P.arc(0, 0, r, 0, 7); return P; };
const heart = (s) => { const P = new Path2D(); P.moveTo(0, s * 0.44); P.bezierCurveTo(-s * 0.74, -s * 0.03, -s * 0.38, -s * 0.62, 0, -s * 0.2); P.bezierCurveTo(s * 0.38, -s * 0.62, s * 0.74, -s * 0.03, 0, s * 0.44); return P; };
function ring(g, text, r, size, color) { // 沿着圆排的字
  g.save(); g.fillStyle = color; g.font = `700 ${size}px ${FONT.sans}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const cs = [...text]; cs.forEach((c, i) => { g.save(); g.rotate(i / cs.length * PI * 2); g.translate(0, -r); g.fillText(c, 0, 0); g.restore(); }); g.restore();
}
// 贴纸上的短字：默认取封面卷号的后半句（365 DAYS），内容文件里写 cover.seal 可以换
export function sealText() { const s = B.cover?.seal; if (typeof s === 'string') return s; const t = String(B.cover?.vol || '').split('·').pop().trim(); return t.length && t.length <= 10 ? t : 'FOR YOU'; }

// d(g, m)：g 画印刷；m(路径, {foil, laser, dir}, 画法) 往遮罩上画
const DRAW = {
  heart(p) { p.body(heart(300), '#ff9db8', { laser: 1, dir: 0.12 }); p.line(heart(226), '#ffffff', 5); p.fill(star(4, 30, 9), '#ffffff', 74, -66); },
  star(p) { p.body(star(5, 150, 82), '#ffe3a0', { laser: 0 }, 16); p.line(star(5, 104, 56), '#c98d2a', 4); },
  spark(p) { p.body(star(4, 168, 46), '#ffffff', { laser: 1, dir: 0.4 }, 8); p.fill(star(4, 60, 17), '#ffffff'); },
  disc(p) { // 光盘：纹路是一圈一圈的，所以彩虹会像扇子一样绕着圆心转
    p.body(round(150), '#f4f4f6', { laser: 1, dir: 'polar' });
    p.g.strokeStyle = 'rgba(40,40,60,0.16)'; p.g.lineWidth = 1.5; for (let r = 74; r < 146; r += 9) { p.g.beginPath(); p.g.arc(0, 0, r, 0, 7); p.g.stroke(); }
    p.fill(round(60), TH.confetti[0]); p.plain(round(60)); p.g.fillStyle = '#fff'; p.g.font = `800 19px ${FONT.sans}`; p.g.textAlign = 'center'; p.g.fillText('SIDE A', 0, -28); p.g.font = `800 16px ${FONT.sans}`; p.g.fillText(sealText(), 0, 39, 78); p.fill(round(17), WHITE); p.line(round(17), 'rgba(40,40,60,0.3)', 2);
  },
  seal(p) { // 防伪章那样的圆标：外圈锯齿金边，里圈镭射
    const P = new Path2D(); for (let i = 0; i < 72; i++) { const a = i * PI / 36, r = i % 2 ? 146 : 158; P[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } P.closePath();
    p.body(P, '#ffe3a0', { laser: 0 }); p.foil(round(120), { laser: 1, dir: 0.25 }); p.fill(round(120), '#f2f4f8'); p.line(round(120), '#a8772a', 4); p.line(round(80), 'rgba(40,40,60,0.55)', 2.5);
    ring(p.g, 'WITH LOVE ★ WITH LOVE ★ ', 100, 22, INK); p.g.fillStyle = INK; p.g.textAlign = 'center'; const [a, b] = sealText().split(' '); if (b) { p.g.font = `800 58px ${FONT.sans}`; p.g.fillText(a, 0, 12, 140); p.g.font = `700 27px ${FONT.sans}`; p.g.fillText(b, 0, 44, 130); } else { p.g.font = `800 40px ${FONT.sans}`; p.g.fillText(a, 0, 14, 140); }
  },
  motif(p) { // 跟着主题换的图案：雪花、冬青、花、叶子、纸飞机……
    const parts = motifParts(TH.motif, 310, TH.motifColor), all = new Path2D(); if (!parts) { // 雪花是线，不是块
      const F = new Path2D(); for (let i = 0; i < 6; i++) { const a = i * PI / 3, at = (r, q) => [Math.cos(a) * r - Math.sin(a) * q, Math.sin(a) * r + Math.cos(a) * q]; F.moveTo(0, 0); F.lineTo(...at(146, 0)); for (const [r, l] of [[70, 40], [104, 30]]) { F.moveTo(...at(r, 0)); F.lineTo(...at(r + l, l)); F.moveTo(...at(r, 0)); F.lineTo(...at(r + l, -l)); } }
      p.stroke(F, '#cfe4ff', 22, { laser: 1, dir: 0.05 }); return; }
    parts.forEach(([q]) => all.addPath(q)); p.body(all, pale(TH.motifColor, 0.5), { laser: 1, dir: 0.18 }, 10); parts.slice(1).forEach(([q, c]) => { p.fill(q, c); p.foil(q, { laser: 0 }); });
  },
  daisy(p) {
    const P = new Path2D(); for (let i = 0; i < 8; i++) { const a = i * PI / 4; P.moveTo(Math.cos(a) * 92 + 54, Math.sin(a) * 92); P.arc(Math.cos(a) * 92, Math.sin(a) * 92, 54, 0, 7); }
    p.body(P, '#ffffff', { laser: 1, dir: 0.33 }); p.fill(round(66), '#ffd36a'); p.foil(round(66), { laser: 0 }); p.line(round(66), 'rgba(120,80,20,0.4)', 3);
    p.g.fillStyle = INK; for (const k of [-1, 1]) { p.g.beginPath(); p.g.ellipse(k * 21, -10, 6, 11, 0, 0, 7); p.g.fill(); } p.g.strokeStyle = INK; p.g.lineWidth = 6; p.g.lineCap = 'round'; p.g.beginPath(); p.g.arc(0, 4, 27, 0.35, PI - 0.35); p.g.stroke();
  },
  ticket(p) {
    const w = 316, h = 158, r = 22, P = new Path2D(); P.moveTo(-w / 2, -h / 2); P.lineTo(w / 2, -h / 2); P.lineTo(w / 2, -r); P.arc(w / 2, 0, r, -PI / 2, PI / 2, true); P.lineTo(w / 2, h / 2); P.lineTo(-w / 2, h / 2); P.lineTo(-w / 2, r); P.arc(-w / 2, 0, r, PI / 2, -PI / 2, true); P.closePath();
    p.g.rotate(-0.16); p.m.rotate(-0.16); p.body(P, '#d9f0ff', { laser: 1, dir: 0.0 }, 6); const I = new Path2D(); I.rect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28); p.line(I, 'rgba(43,38,34,0.7)', 3);
    p.g.fillStyle = INK; p.g.textAlign = 'center'; p.g.font = `800 25px ${FONT.sans}`; p.g.fillText('ADMIT TWO', -28, -26); p.g.font = `800 50px ${FONT.sans}`; p.g.fillText(sealText(), -28, 30, 196); p.g.setLineDash([7, 8]); p.g.lineWidth = 3; p.g.strokeStyle = 'rgba(43,38,34,0.6)'; p.g.beginPath(); p.g.moveTo(92, -h / 2 + 18); p.g.lineTo(92, h / 2 - 18); p.g.stroke(); p.g.setLineDash([]);
    p.fill(heart(44), '#d8402e', 122, 0);
  },
};
const chan = (laser, dir) => `rgb(255,${Math.round(laser * 255)},${Math.round((((dir || 0) % 1) + 1) % 1 * 255)})`;
function pen(g, m) {
  const mask = (o, f) => { if (o.dir === 'polar') { const cg = m.createConicGradient(0, 0, 0); for (let i = 0; i <= 64; i++) { const t = i / 64; cg.addColorStop(t, `rgb(255,255,${Math.round(t * 255)})`); } m.fillStyle = m.strokeStyle = cg; } else m.fillStyle = m.strokeStyle = chan(o.laser, o.dir); f(); };
  return {
    g, m,
    // 主体：白边、影子、印刷色，整块都是箔。soft：把尖角磨圆多少
    body(P, color, o, soft = 0) {
      g.lineJoin = g.lineCap = 'round'; g.save(); g.shadowColor = 'rgba(50,30,20,0.34)'; g.shadowBlur = 14; g.shadowOffsetY = 6; g.strokeStyle = g.fillStyle = WHITE; g.lineWidth = 26 + soft; g.stroke(P); g.restore(); g.fillStyle = WHITE; g.fill(P);
      g.fillStyle = g.strokeStyle = color; g.fill(P); if (soft) { g.lineWidth = soft; g.stroke(P); }
      m.lineJoin = m.lineCap = 'round'; mask(o, () => { m.fill(P); if (soft) { m.lineWidth = soft; m.stroke(P); } });
    },
    stroke(P, color, w, o) { g.lineJoin = g.lineCap = 'round'; g.save(); g.shadowColor = 'rgba(50,30,20,0.34)'; g.shadowBlur = 14; g.shadowOffsetY = 6; g.strokeStyle = WHITE; g.lineWidth = w + 26; g.stroke(P); g.restore(); g.strokeStyle = color; g.lineWidth = w; g.stroke(P); m.lineJoin = m.lineCap = 'round'; mask(o, () => { m.lineWidth = w; m.stroke(P); }); },
    foil(P, o) { mask(o, () => m.fill(P)); },
    plain(P) { m.fillStyle = '#000'; m.fill(P); },
    fill(P, c, x = 0, y = 0) { g.save(); g.translate(x, y); g.fillStyle = c; g.fill(P); g.restore(); },
    line(P, c, w) { g.strokeStyle = c; g.lineWidth = w; g.stroke(P); },
  };
}
// 画一个内置镭射贴纸，返回 { map, mask }。印刷和遮罩是一次画出来的，各自登记，打包时都会存成图
export function laserArt(kind) {
  let M = null; const key = 'laser:' + kind + (kind === 'motif' ? ':' + TH.motif : '');
  const run = (g) => { const mc = cv(S, S), m = mc.getContext('2d'); m.fillStyle = '#000'; m.fillRect(0, 0, S, S); m.translate(C, C); g.save(); g.translate(C, C); DRAW[kind](pen(g, m)); g.restore(); return mc; };
  const map = art(key, S, S, (g) => { M = run(g); });
  const mask = art(key + ':m', S, S, (g) => { g.drawImage(M || run(cv(S, S).getContext('2d')), 0, 0); });
  return { map, mask };
}
// 插画贴纸的局部烫金：画里金黄色的地方（铃铛、金币、星星）压上金箔，别的还是原来的画。一点金色都没有就返回 null
export function goldMask(canvas, key) {
  const make = (g, w, h) => {
    const src = canvas.getContext('2d').getImageData(0, 0, w, h), a = src.data, out = g.createImageData(w, h), o = out.data; let n = 0;
    for (let i = 0; i < a.length; i += 4) {
      const r = a[i] / 255, gr = a[i + 1] / 255, b = a[i + 2] / 255, mx = Math.max(r, gr, b), mn = Math.min(r, gr, b), d = mx - mn, hue = d ? (mx === r ? ((gr - b) / d) * 60 : mx === gr ? 120 + ((b - r) / d) * 60 : 240) : 0;
      const k = a[i + 3] < 200 ? 0 : Math.min(1, Math.max(0, (d / mx - 0.42) / 0.14)) * Math.min(1, Math.max(0, (mx - 0.62) / 0.12)) * Math.min(1, Math.max(0, (hue - 30) / 5)) * Math.min(1, Math.max(0, (58 - hue) / 5));
      o[i] = k * 255; o[i + 1] = o[i + 2] = 0; o[i + 3] = 255; if (k > 0.5) n++;
    }
    g.putImageData(out, 0, 0); return n;
  };
  if (canvas.baked) { const m = art(key, 1, 1, () => {}); return m.baked ? m : null; }
  const c = cv(canvas.width, canvas.height), n = make(c.getContext('2d'), c.width, c.height); if (n < 260) return null; if (!key) return c;
  return art(key, c.width, c.height, (g) => g.drawImage(c, 0, 0));
}
