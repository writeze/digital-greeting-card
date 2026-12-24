// bake.mjs 和 pack.mjs 共用的命令行参数
import { readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
export function options() {
  const arg = (k, d = '') => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
  const file = arg('config'), cfg = file ? JSON.parse(readFileSync(resolve(file), 'utf8')) : null;
  const book = arg('book', cfg?.book || 'anniversary'), theme = arg('theme', cfg?.theme || '');
  if (!/^[\w\u4e00-\u9fff-]+$/.test(book) || !/^\w*$/.test(theme)) { console.error('书名或主题名里有不能用的字符'); process.exit(1); }
  if (cfg && theme) cfg.theme = theme;
  return { arg, cfg, book, theme, tag: cfg ? basename(file).replace(/\.json$/i, '') : book + (theme ? '-' + theme : '') };
}
