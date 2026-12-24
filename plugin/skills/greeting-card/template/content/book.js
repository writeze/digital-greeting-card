import { clone } from './names.js';
import { applyOverrides } from './apply.js';
import { PRESETS } from './presets.js';
import { readShare } from '../src/share.js';

// 用哪一套内容。做你自己的书：复制一本 content/ 里的书，改好字，在 presets.js 里加一行，再把下面的 DEFAULT 换成你的文件名。
// 开发时也可以在网址后面加 ?book=birthday 临时切换；如果从 studio.html 实时预览打开，会合并自定义配置。
const DEFAULT = 'anniversary-en';
const QS = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
const want = QS.get('book') || (QS.get('lang') === 'en' ? 'anniversary-en' : DEFAULT), pick = Object.hasOwn(PRESETS, want) ? want : DEFAULT;

// 改动从哪来：window.__STUDIO、分享链接（# 后面），或者 studio.html 存在 sessionStorage 里的
let ov = (typeof window !== 'undefined' && window.__STUDIO) || null;
if (!ov && typeof location !== 'undefined') {
  const got = await readShare(location.hash);
  if (got?.locked) { const { askPass } = await import('../src/gate.js'); ov = await askPass({ ...got, en: /-en$/.test(pick), theme: QS.get('theme') }); }
  else if (got?.broken) { const { notice } = await import('../src/gate.js'); notice(/-en$/.test(pick)); }
  else ov = got?.cfg || null;
}
if (!ov && QS.has('studio')) {
  try { const raw = sessionStorage.getItem('dgc_studio_cfg'); if (raw) ov = JSON.parse(raw); } catch (e) { /* 读不了就用原书 */ }
}
const B = applyOverrides(clone((await PRESETS[pick]()).default), ov);
if (QS.has('minimal')) {
  B.decor = { flags: false, props: false, mascot: false, pageStickers: false, ...(B.decor || {}) };
  if (!B.fallOverride) B.fallOverride = 'none';
}
export default B;
