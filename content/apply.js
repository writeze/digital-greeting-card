// 把工坊、分享链接、方案 JSON 里的改动合到一本书上。网页、打包、测试用的都是这一份。
// 链接是别人发来的，里面什么都可能有：不是该有的类型就跳过，书照样能打开。
import { rename } from './names.js';
import { openTime } from '../src/share-time.js';

const text = (v, max = 400) => (typeof v === 'string' && v.trim() ? v.slice(0, max) : undefined);
const list = (v) => (Array.isArray(v) ? v : []);
const num = (v, d = 0) => (Number.isFinite(+v) ? +v : d);
// 图片只认这几种来源：自带素材、镭射贴纸、网页图片、上传后转成的图
const okSrc = (s) => typeof s === 'string' && /^(?:laser:\w+$|assets\/|https?:\/\/|data:image\/)/i.test(s) && !s.includes('..');

// [改动里的名字, 内容文件里的位置]。工坊的输入框、JSON 导入导出、my-book.js 导出也按这张表走
export const TEXT_FIELDS = [
  ['coverScript', 'cover.script'], ['coverName', 'cover.name'], ['coverVol', 'cover.vol'], ['bookName', 'bookName'],
  ['introTitle', 'pages.intro.title'], ['introLead', 'pages.intro.lead'], ['introNote', 'pages.intro.note'],
  ['screenBig', 'pages.screen.big'], ['screenSmall', 'pages.screen.small'], ['screenBeat', 'pages.screen.beat'], ['screenStamp', 'pages.screen.stamp'],
  ['laughCta', 'pages.laugh.cta'], ['laughSmall', 'pages.laugh.small'],
  ['photoTitle', 'pages.photo.title'], ['photoSub', 'pages.photo.sub'], ['photoCaption', 'pages.photo.caption'],
  ['launchBig', 'pages.launch.big'], ['wishBig', 'pages.wish.big'], ['wishWished', 'pages.wish.wished'],
  ['finaleBig', 'pages.finale.big'], ['finaleSmall', 'pages.finale.small'], ['endBig', 'pages.end.big'], ['endSmall', 'pages.end.small'], ['backText', 'pages.back.text'],
];
function put(o, path, v) { const k = path.split('.'), last = k.pop(); for (const p of k) o = o[p]; o[last] = v; }

export function applyOverrides(B, ov) {
  if (!ov || typeof ov !== 'object') return B;
  rename(B, text(ov.coverName, 60), text(ov.fromName, 60)); // 先整本换名字，再放下面单独填的字
  if (text(ov.theme)) B.theme = ov.theme;
  for (const [k, path] of TEXT_FIELDS) { const v = text(ov[k]); if (v !== undefined) put(B, path, v); }
  if (text(ov.bookName)) B.spreads[0].title = B.bookName;
  if (ov.coverWindow === 'photo' || list(ov.coverWindow).length) B.cover.window = ov.coverWindow;
  if (ov.phoneEnabled === false) B.pages.intro.phone = null;
  else if (B.pages.intro.phone) {
    if (text(ov.phoneDate, 10)) B.pages.intro.phone.date = ov.phoneDate;
    if (text(ov.phoneMark, 20)) B.pages.intro.phone.mark = ov.phoneMark;
  }
  const slides = list(ov.launchSlides).filter((s) => Array.isArray(s)).slice(0, 12).map(([a, b]) => [text(a, 60) || '', text(b, 80) || '']);
  if (slides.length) B.pages.launch.slides = slides;
  if (ov.finaleTune === null || text(ov.finaleTune)) B.pages.finale.tune = ov.finaleTune;
  const A = B.assets;
  if (okSrc(ov.photoDataUrl)) A.photo = ov.photoDataUrl;
  if (okSrc(ov.phoneDataUrl)) A.phone = ov.phoneDataUrl;
  if (okSrc(ov.presenterDataUrl)) A.presenter = ov.presenterDataUrl;
  if (okSrc(ov.wisherDataUrl)) { const w = ov.wisherDataUrl; A.wisher = { stand: w, wish: w, happy: w, wave: w }; }
  if (text(ov.stickerPack)) B.stickerPack = ov.stickerPack;
  if (text(ov.fallOverride)) B.fallOverride = ov.fallOverride;
  if (text(ov.deskOverride)) B.deskOverride = ov.deskOverride;
  if (ov.decor && typeof ov.decor === 'object') B.decor = { ...(B.decor || {}), ...ov.decor };
  if (typeof ov.buddyWear === 'string') B.buddyWear = ov.buddyWear;
  const mine = list(ov.customStickers).filter(okSrc); if (mine.length) B.customStickers = mine;
  if (Array.isArray(ov.placedStickers)) {
    B.placedStickers = ov.placedStickers.filter((s) => s && okSrc(s.src) && num(s.spread) > 0 && num(s.spread) < 8).slice(0, 80)
      .map((s, i) => ({ id: String(s.id || 'stk_' + i), src: s.src, spread: Math.round(num(s.spread, 1)), x: num(s.x), z: num(s.z), rot: num(s.rot), scale: Math.min(3, Math.max(0.3, num(s.scale, 1))) }));
  }
  if (num(ov.year) > 2000) B.year = Math.round(ov.year);
  if (typeof ov.reply === 'boolean') B.reply = ov.reply;
  if (ov.seal && typeof ov.seal === 'object' && openTime(ov.seal)) B.seal = { openAt: ov.seal.openAt };
  return B;
}
