// 图片版：一页一页往下看。三种情况会用到：
//   1. 设备画不了 3D（没有 WebGL2、显卡被禁用）时，自动换成它，不会一片空白；
//   2. 想打印或存成 PDF（网址加 ?plain）；
//   3. 用读屏软件，或者就是想安安静静看一遍字。
// 书页、立体件用的还是 content.js 画的那些图，拼在一起；看得到但印不出来的（聊天、幻灯片、愿望）写在图下面。
import B from '../content/book.js';
import * as C from './content.js';
import { loadPics, loadImg } from './assets.js';
import { laserFor, laserArt } from './foil-art.js';
import { spreadText } from './spread-text.js';
import { setupReply } from './reply.js';

const EN = B.lang === 'en', tx = (zh, en) => (EN ? en : zh), { W, D } = C.BOOK, N = C.NLEAF, K = 1024 / W; // K：一厘米几个像素
const CSS = `
.plain, .plain body { background: var(--desk, #c9ae88); overflow: auto; height: auto; min-height: 100%; touch-action: auto; user-select: auto; -webkit-user-select: auto; }
.plain #gl, .plain #loading, .plain #foot, .plain #chap, .plain #brand, .plain #clawdMenu, .plain #lightbox, .plain #lgsvg { display: none !important; }
#flat { max-width: 1080px; margin: 0 auto; padding: calc(24px + env(safe-area-inset-top)) 16px 72px; color: var(--ink-on, #3b2b1d); font: 16px/1.75 "PingFang SC", -apple-system, "Microsoft YaHei", "Segoe UI", Roboto, sans-serif; }
#flat header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 22px; } #flat h1 { margin: 0; font-size: 22px; line-height: 1.35; }
#flat .acts { display: flex; gap: 8px; flex-wrap: wrap; } #flat .acts :is(button, a) { display: inline-flex; align-items: center; min-height: 40px; border: 0; border-radius: 99px; padding: 0 16px; font: 600 14px/1 inherit; font-family: inherit; text-decoration: none; cursor: pointer; background: rgba(255,253,247,.92); color: #3a2f26; } #flat .acts .pri { background: var(--cloth); color: #fffaf0; } #flat :focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
#flat section { margin: 0 0 40px; } #flat h2 { font-size: 17px; margin: 0 0 10px; } #flat h2 small { font-weight: 500; opacity: .75; margin-right: .6em; }
#flat .pg { display: flex; justify-content: center; } #flat .pg img { display: block; min-width: 0; height: auto; filter: drop-shadow(0 8px 18px rgba(40,20,5,.24)); } #flat .pg.two img { width: 50%; } #flat .pg.one img { width: min(480px, 88%); }
#flat .txt { margin: 14px auto 0; max-width: 40em; } #flat .txt p { margin: 0 0 4px; } #flat .wait { opacity: .75; }
@media (max-width: 640px) { #flat .pg.two { flex-direction: column; align-items: center; gap: 12px; } #flat .pg.two img { width: 100%; } }
@media print { @page { size: A4 landscape; margin: 10mm; } html.plain, .plain body { background: #fff !important; } #flat { max-width: none; padding: 0; color: #222; } #flat header, #reply, #replyBox { display: none !important; } #flat section { break-inside: avoid; break-after: page; margin: 0; } #flat section:last-of-type { break-after: auto; } #flat .pg img { filter: none; } #flat .pg.two { flex-direction: row; gap: 0; } #flat .pg.two img { width: 122mm; } #flat .pg.one img { width: auto; max-height: 150mm; } #flat .txt { font-size: 9.5pt; line-height: 1.5; margin-top: 4mm; columns: 2; max-width: none; } #flat .txt p { break-inside: avoid; } }`;

const asImg = async (c) => (c && c.baked && c.src ? loadImg(c.src).catch(() => null) : c); // 打包版里是存好的图
// 在一面上放一张图：x、y 是中心，w、h 是大小，都用像素
function put(g, im, x, y, w, h, rot = 0) { if (!im) return; g.save(); g.translate(x, y); g.rotate(rot); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); }

async function pageArt(f, IMG, pieces, stuck, decals) {
  const base = C.faceArt(f, IMG), cover = f === 0 || f === 1 || f === 2 * N - 2 || f === 2 * N - 1, bg = await asImg(base), c = C.cv(base.width, base.height), g = c.getContext('2d');
  g.imageSmoothingQuality = 'high'; g.drawImage(bg, 0, 0, c.width, c.height);
  if (f === 0 || f === 2 * N - 1) return c;
  // 封面、封底里的那两面比内页大一圈：换算到内页的坐标
  const k = cover ? c.width / (W + C.BOOK.over) : K, oz = cover ? C.BOOK.over : 0, ox = cover && f === 1 ? C.BOOK.over : 0, at = (x) => (x + ox) * k, az = (z) => (z + oz) * k;
  for (const s of stuck.filter((s) => s.face === f)) put(g, await asImg(s.canvas), at(s.x), Math.max(az(s.z), s.h > 4 ? (s.h / 2 + 0.35) * k : -1e9), s.w * k, s.h * k, s.rot || 0);
  if (B.decor?.pageStickers !== false && (new URLSearchParams(location.search).get('stickers') ?? B.stickerPack) !== 'none') {
    for (const o of C.LOOSE.filter((o) => o.face === f && !o.fall)) { const las = !(o.slot != null && IMG.stickers.length) && C.LASER_ON ? laserFor(o) : null, im = await asImg(las ? laserArt(las).map : C.looseArt(o, IMG.stickers)), s = o.s * (las ? 1.5 : 1.35); put(g, im, o.x, o.y, s, s, o.rot || 0); }
  }
  for (const d of decals.filter((d) => d.face === f)) put(g, await asImg(d.canvas), at(d.x), az(d.z), d.w * k, d.h * k, -(d.rot || 0));
  for (const s of (B.placedStickers || []).filter((s) => (s.x < 0 ? 2 * s.spread - 1 : 2 * s.spread) === f)) { // 工坊里放的贴纸：x、z 从书脊正中算
    const las = /^laser:/.test(s.src), im = las ? await asImg(laserArt(s.src.slice(6)).map) : await loadImg(window.__STICKER_MAP?.[s.src] || s.src).then((i) => C.makeStickerCanvas(i)).catch(() => null), sz = 4.04 * (s.scale || 1) * k; put(g, im, at(s.x < 0 ? s.x + W : s.x), az(s.z + D / 2), sz, sz, -(s.rot || 0));
  }
  const mine = pieces.filter((p) => p.face === f).sort((a, b) => a.z - b.z);
  for (const p of mine) {
    const im = await asImg(p.phone ? p.alt : p.front), pw = p.wcm * k, ph = p.hcm * k, y = az(p.z), x = at(p.x);
    g.save(); g.shadowColor = 'rgba(40,20,8,.32)'; g.shadowBlur = 20; g.shadowOffsetX = 7; g.shadowOffsetY = 9; put(g, im, x, y - ph / 2, pw, ph, p.phone ? -0.05 : 0); g.restore();
    if (p.id === 'monitor') chatOn(g, x, y, k, p); if (p.id === 'keynote') slideOn(g, x, y - ph / 2, k);
  }
  return c;
}
function chatOn(g, x, y, k, p) { // 屏幕里的聊天：左边是对方，右边是自己
  const S = C.MONITOR_SCREEN, cw = p.wcm - p.padcm * 2, x0 = x + (S.x0 - cw / 2) * k, y0 = y - (p.hcm - p.padcm - S.y0) * k, w = S.w * k, h = S.h * k, rows = (B.pages.screen.chat || []).slice(0, 4), rh = h / (rows.length + 0.4), fs = Math.min(rh * 0.42, w / 13);
  g.save(); g.textBaseline = 'middle'; g.font = `600 ${fs}px ${C.FONT.sans}`;
  rows.forEach(([t, , side], i) => { const tw = g.measureText(t).width + fs * 1.2, bx = side === 'r' ? x0 + w - tw - fs * 0.5 : x0 + fs * 0.5, by = y0 + rh * (i + 0.28); g.fillStyle = side === 'r' ? '#ffd36a' : '#fff6e4'; g.fillRect(bx, by, tw, rh * 0.74); g.fillStyle = '#1d2c66'; g.fillText(t, bx + fs * 0.6, by + rh * 0.38); }); g.restore();
}
function slideOn(g, x, y, k) { const s = (B.pages.launch.slides || [])[2] || B.pages.launch.slides?.[0]; if (!s) return; const w = C.KEYNOTE.sx * k; let fs = w * 0.1; g.save(); g.textAlign = 'center'; g.fillStyle = '#f5f5f7'; do { g.font = `700 ${fs}px ${C.FONT.sans}`; fs -= 2; } while (g.measureText(s[0]).width > w * 0.86 && fs > 12); g.fillText(s[0], x, y); if (s[1]) { g.font = `500 ${w * 0.045}px ${C.FONT.sans}`; g.fillStyle = '#a1a1a6'; g.fillText(s[1], x, y + w * 0.085); } g.restore(); }

let shown = null;
export function showFlat(why = 'ask') { return shown || (shown = run(why)); }
async function run(why) {
  const root = document.documentElement; root.classList.add('plain'); document.title = B.meta.title;
  document.querySelector('meta[name=viewport]')?.setAttribute('content', 'width=device-width,initial-scale=1,viewport-fit=cover'); // 图片版可以双指放大
  document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
  const box = Object.assign(document.createElement('main'), { id: 'flat' }), head = document.createElement('header'), h1 = Object.assign(document.createElement('h1'), { textContent: B.bookName }), acts = Object.assign(document.createElement('div'), { className: 'acts' }), wait = Object.assign(document.createElement('p'), { className: 'wait', textContent: tx('正在把书页摊开……', 'Laying out the pages…') });
  const print = Object.assign(document.createElement('button'), { type: 'button', className: 'pri', textContent: tx('打印 / 存成 PDF', 'Print / save as PDF'), disabled: true, onclick: () => window.print() });
  const back = new URL(location.href); back.searchParams.delete('plain'); acts.append(print); if (why === 'ask') acts.append(Object.assign(document.createElement('a'), { href: back.href, textContent: tx('看立体版', 'Open the 3D book') }));
  head.append(h1, acts); box.append(head); if (why !== 'ask') box.append(Object.assign(document.createElement('p'), { textContent: tx('这台设备画不了立体书，先看图片版，内容是一样的。', 'This device cannot draw the 3D book, so here are the same pages as pictures.') })); box.append(wait); document.body.append(box);
  const IMG = {}; await loadPics(IMG); IMG.stickers = IMG.stickers || [];
  const pieces = await C.buildPiecesAsync(IMG), stuck = C.buildStuck(IMG), decals = C.buildDecals();
  for (let s = 0; s <= N; s++) {
    const faces = s === 0 ? [0] : s === N ? [2 * N - 1] : [2 * s - 1, 2 * s], sp = C.SPREADS[s], sec = document.createElement('section'), h2 = document.createElement('h2'), row = Object.assign(document.createElement('div'), { className: 'pg ' + (faces.length > 1 ? 'two' : 'one') }), text = Object.assign(document.createElement('div'), { className: 'txt' });
    if (sp.no) h2.append(Object.assign(document.createElement('small'), { textContent: sp.no })); h2.append(s ? sp.title : tx('封面', 'Cover'));
    for (const f of faces) { const c = await pageArt(f, IMG, pieces, stuck, decals), im = Object.assign(new Image(), { alt: '', width: c.width, height: c.height }); im.src = c.toDataURL('image/jpeg', 0.88); im.dataset.face = f; row.append(im); await new Promise((r) => setTimeout(r, 0)); }
    row.firstChild.alt = tx(`${sp.title}，文字在图下面`, `${sp.title}. The text is below the picture.`);
    for (const t of spreadText(B, s)) text.append(Object.assign(document.createElement('p'), { textContent: t }));
    sec.append(h2, row, text); box.insertBefore(sec, wait);
  }
  wait.remove(); setupReply(acts); print.disabled = false; root.dataset.flat = 'ready';
}
