// 入口：看看这个浏览器能不能画 3D。能就打开书，不能就换成一页一页的图。
import B from '../content/book.js';
import THEMES from '../themes/index.js';
import { DESKS } from '../themes/desks.js';
{ // 等待页、标签页标题先换成这本书的字
  const q = (s) => document.querySelector(s), set = (s, v) => { const e = q(s); if (e) e.textContent = v; };
  document.title = B.meta.title; set('#loading .lb em', B.cover.script); set('#loading .lb b', B.cover.name); set('#loading .lb span', B.cover.vol.replace(/\s+/g, ' ')); set('#title', B.bookName);
  const T = THEMES[new URLSearchParams(location.search).get('theme')] || THEMES[window.__THEME] || THEMES[B.theme] || THEMES.winter, st = document.documentElement.style;
  // 加载页、网页底色、状态栏一开始就用这本书的桌面颜色：以前写死米黄色，换了主题，Safari 上下两条就和页面接不上
  { const D = DESKS[new URLSearchParams(location.search).get('desk') || (window.__study ? 'study' : B.deskOverride || T.desk)] || DESKS.oak; st.setProperty('--desk0', D.a); st.setProperty('--desk', D.far); st.setProperty('--ink-on', D.ink); st.setProperty('--mute-on', D.mute); st.setProperty('--red-on', D.red); q('meta[name=theme-color]')?.setAttribute('content', D.far); }
  // 装订动画里的七张书页：从最下面一张（最后一页）到最上面一张，颜色就是这本书各页的颜色
  { const g = T.pages, L = [g.finale, g.wish, g.launch, g.photo, g.laugh, g.screen, g.intro]; L.forEach((p, i) => { st.setProperty('--p' + i, p.paper); st.setProperty('--b' + i, p.band || p.night || (p.ray && p.ray[0]) || T.tabs[5 - i] || p.paper); if (i < 6) st.setProperty('--t' + i, T.tabs[5 - i]); }); }
  st.setProperty('--cloth', T.cover.cloth); st.setProperty('--sky1', T.cover.sky[0]); st.setProperty('--sky2', T.cover.sky[1]);
  document.documentElement.classList.add('dyed');
  // 书名可能来自分享链接（#c=…），只当文字放，不当网页代码解析
  if (B.lang === 'en') { // English book: replace the Chinese in the page before it shows
    document.documentElement.lang = 'en';
    const lab = (sel, v) => { const e = q(sel); if (e) e.setAttribute('aria-label', v); };
    lab('#loading', 'Binding the book'); lab('[data-go="prev"]', 'Previous page'); lab('[data-go="next"]', 'Next page'); lab('[data-go="reset"]', 'Reset view');
    lab('[data-go="music"]', 'Music'); lab('[data-go="sound"]', 'Sound'); lab('[data-go="clawd"]', 'Clawd menu');
    set('#loading p', 'Binding the book…'); set('#hint', 'Tap the cover to open'); set('#mic', 'Blow with mic'); set('#lbClose', 'Tap to close');
    const rot = q('#rot'); if (rot && rot.lastChild) rot.lastChild.textContent = 'Rotate for a larger book';
    set('#cmPoke', 'Demo page'); set('#cmMascot', 'Mascot'); set('#cmMinimal', 'Minimal desk'); set('#cmAuto', 'Auto-flip'); set('#cmFull', 'Fullscreen'); set('#clawdMenu .cm-lbl', 'Accessory');
    const wear = { '': 'Auto', phones: 'Phones', beanie: 'Beanie', shades: 'Shades', party: 'Party', nightcap: 'Cap', cape: 'Magic cape', none: 'None' };
    document.querySelectorAll('#cmWears button').forEach((b) => { if (wear[b.dataset.w]) b.textContent = wear[b.dataset.w]; });
  }
  const br = q('#brand'); if (br) br.replaceChildren(String(B.bookName), document.createElement('br'), (B.lang === 'en' ? 'VOL. 1 · ' : '第一册 · ') + (B.year || new Date().getFullYear()));
}
(async function () {
  const cp = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype, QS = new URLSearchParams(location.search);
  if (cp && !cp.roundRect) cp.roundRect = function (x, y, w, h, r) { // Safari 16 以前、旧的微信内核没有圆角矩形
    const q = Math.min(Array.isArray(r) ? r[0] : r || 0, w / 2, h / 2); this.moveTo(x + q, y); this.arcTo(x + w, y, x + w, y + h, q); this.arcTo(x + w, y + h, x, y + h, q); this.arcTo(x, y + h, x, y, q); this.arcTo(x, y, x + w, y, q); this.closePath();
  };
  // 图片版：画不了 3D 时自动用，也可以自己打开（?plain，能打印、能放大）
  const plain = window.__plain = (why) => import('./flat.js').then((m) => m.showFlat(why)).catch((e) => console.error(e));
  // 定了拆封时间：先看信封。工坊里只有点「预览封口」才出现
  if (B.seal?.openAt && !QS.has('bake') && (!QS.has('studio') || QS.get('gate') === 'time')) { const { waitOpen } = await import('./gate.js'); await waitOpen({ openAt: B.seal.openAt, en: B.lang === 'en', theme: QS.get('theme') || window.__THEME || B.theme, name: B.cover.name, preview: QS.has('gate') }); }
  if (QS.has('studio') && QS.get('gate') === 'pass') { const { askPass } = await import('./gate.js'); await askPass({ hint: QS.get('hint'), openAt: B.seal?.openAt, open: async () => true, en: B.lang === 'en', theme: QS.get('theme') || B.theme, preview: true }); }
  if (QS.has('plain')) { plain('ask'); return; }
  let gl = null; const o = { alpha: true, antialias: true, depth: true, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: QS.has('shot') || QS.has('studio'), powerPreference: 'high-performance' };
  try { gl = document.getElementById('gl').getContext('webgl2', o); } catch (e) { gl = null; }
  if (!gl) { plain('nogl'); return; }
  window.__gl = gl;
  // 先让占位动画画出来，再开始忙
  const go = () => import('./main.js').then((m) => m.started).catch((e) => { console.error(e); plain('error'); });
  let gone = false; const once = () => { if (!gone) { gone = true; go(); } }; requestAnimationFrame(() => setTimeout(once, 30)); setTimeout(once, 600);
})();
