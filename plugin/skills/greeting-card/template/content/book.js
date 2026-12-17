// 用哪一套内容。做你自己的书：复制 anniversary.js 或 birthday.js，改好字，把下面的 DEFAULT 换成你的文件名。
// 开发时也可以在网址后面加 ?book=birthday 临时切换；如果从 studio.html 实时预览打开，会合并自定义配置。
const DEFAULT = 'anniversary-en';
const PRESETS = {
  anniversary: () => import('./anniversary.js'),
  'anniversary-en': () => import('./anniversary-en.js'),
  birthday: () => import('./birthday.js'),
};
const QS = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
const pick = QS.get('book') || (QS.get('lang') === 'en' ? 'anniversary-en' : DEFAULT);
const base = (await (PRESETS[pick] || PRESETS[DEFAULT])()).default;

// 克隆一份，支持通过 URL Hash (#c=...)、window.__STUDIO 或 studio.html 的 sessionStorage 注入定制内容
function clone(v) {
  if (typeof v === 'function' || v === null || typeof v !== 'object') return v;
  if (Array.isArray(v)) return v.map(clone);
  const o = {}; for (const k of Object.keys(v)) o[k] = clone(v[k]); return o;
}
function decodeHashCfg() {
  if (typeof location === 'undefined' || !location.hash) return null;
  const m = location.hash.match(/(?:^|[#&])c=([A-Za-z0-9_-]+)/);
  if (!m) return null;
  try {
    const b64 = m[1].replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b64 + '='.repeat((4 - b64.length % 4) % 4));
    const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch (e) { return null; }
}
const B = clone(base);
let ov = typeof window !== 'undefined' && window.__STUDIO ? window.__STUDIO : decodeHashCfg();
if (!ov && QS.has('studio')) {
  try { const raw = sessionStorage.getItem('dgc_studio_cfg'); if (raw) ov = JSON.parse(raw); } catch (e) {}
}
if (ov) {
  if (ov.theme) B.theme = ov.theme;
  if (ov.coverScript) B.cover.script = ov.coverScript;
  if (ov.coverName) B.cover.name = ov.coverName;
  if (ov.coverVol) B.cover.vol = ov.coverVol;
  if (ov.coverWindow) B.cover.window = ov.coverWindow;
  if (ov.bookName) { B.bookName = ov.bookName; B.spreads[0].title = ov.bookName; }
  if (ov.introTitle) B.pages.intro.title = ov.introTitle;
  if (ov.introLead) B.pages.intro.lead = ov.introLead;
  if (ov.introNote) B.pages.intro.note = ov.introNote;
  if (ov.phoneEnabled === false) B.pages.intro.phone = null;
  else if (B.pages.intro.phone) {
    if (ov.phoneDate) B.pages.intro.phone.date = ov.phoneDate;
    if (ov.phoneMark) B.pages.intro.phone.mark = ov.phoneMark;
  }
  if (ov.screenBig) B.pages.screen.big = ov.screenBig;
  if (ov.screenSmall) B.pages.screen.small = ov.screenSmall;
  if (ov.screenBeat) B.pages.screen.beat = ov.screenBeat;
  if (ov.screenStamp) B.pages.screen.stamp = ov.screenStamp;
  if (ov.laughCta) B.pages.laugh.cta = ov.laughCta;
  if (ov.laughSmall) B.pages.laugh.small = ov.laughSmall;
  if (ov.photoTitle) B.pages.photo.title = ov.photoTitle;
  if (ov.photoSub) B.pages.photo.sub = ov.photoSub;
  if (ov.photoCaption) B.pages.photo.caption = ov.photoCaption;
  if (ov.launchBig) B.pages.launch.big = ov.launchBig;
  if (Array.isArray(ov.launchSlides) && ov.launchSlides.length) B.pages.launch.slides = ov.launchSlides;
  if (ov.wishBig) B.pages.wish.big = ov.wishBig;
  if (ov.wishWished) B.pages.wish.wished = ov.wishWished;
  if (ov.finaleBig) B.pages.finale.big = ov.finaleBig;
  if (ov.finaleSmall) B.pages.finale.small = ov.finaleSmall;
  if (ov.finaleTune !== undefined) B.pages.finale.tune = ov.finaleTune;
  if (ov.endBig) B.pages.end.big = ov.endBig;
  if (ov.backText) B.pages.back.text = ov.backText;
  if (ov.photoDataUrl) B.assets.photo = ov.photoDataUrl;
  if (ov.phoneDataUrl) B.assets.phone = ov.phoneDataUrl;
  if (ov.presenterDataUrl) B.assets.presenter = ov.presenterDataUrl;
  if (ov.wisherDataUrl) B.assets.wisher = { stand: ov.wisherDataUrl, wish: ov.wisherDataUrl, happy: ov.wisherDataUrl, wave: ov.wisherDataUrl };
  if (ov.stickerPack !== undefined) B.stickerPack = ov.stickerPack;
  if (ov.fallOverride) B.fallOverride = ov.fallOverride;
  if (ov.deskOverride) B.deskOverride = ov.deskOverride;
  if (ov.decor && typeof ov.decor === 'object') B.decor = { ...(B.decor || {}), ...ov.decor };
  if (ov.buddyWear !== undefined) B.buddyWear = ov.buddyWear;
  if (Array.isArray(ov.customStickers) && ov.customStickers.length) B.customStickers = ov.customStickers;
  if (Array.isArray(ov.placedStickers)) B.placedStickers = ov.placedStickers;
}
if (QS.has('minimal')) {
  B.decor = { flags: false, props: false, mascot: false, pageStickers: false, ...(B.decor || {}) };
  if (!B.fallOverride) B.fallOverride = 'none';
}
export default B;
