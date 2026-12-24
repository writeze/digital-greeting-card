// 能选的书。加一本自己的：把文件放进 content/，在 PRESETS 里照样加一行。
export const PRESETS = {
  anniversary: () => import('./anniversary.js'),
  birthday: () => import('./birthday.js'),
  christmas: () => import('./christmas.js'),
  newyear: () => import('./newyear.js'),
  graduation: () => import('./graduation.js'),
  thanks: () => import('./thanks.js'),
  'anniversary-en': () => import('./anniversary-en.js'),
  'birthday-en': () => import('./birthday-en.js'),
  'christmas-en': () => import('./christmas-en.js'),
};
