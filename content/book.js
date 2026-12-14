// 用哪一套内容。做你自己的书：复制 anniversary.js 或 birthday.js，改好字，把下面的 DEFAULT 换成你的文件名。
// 开发时也可以在网址后面加 ?book=birthday 临时切换。打包（tools/pack.mjs）时用命令行参数选。
const DEFAULT = 'anniversary';
const PRESETS = {
  anniversary: () => import('./anniversary.js'),
  birthday: () => import('./birthday.js'),
};
const pick = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('book') : null;
export default (await (PRESETS[pick] || PRESETS[DEFAULT])()).default;
