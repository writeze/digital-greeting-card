// 第二步：打包成一个 HTML 文件。脚本、three.js、画好的贴图、照片全部内嵌，双击或者放到任何静态托管上都能打开。
// 用法：先 node tools/bake.mjs --book=anniversary，再 node tools/pack.mjs --book=anniversary [--theme=spring]
// 输出 build/<book>.html（带主题时是 build/<book>-<theme>.html）。
import { readFileSync, writeFileSync, statSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as esbuild from 'esbuild';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) || '').split('=')[1] || d;
const book = arg('book', 'anniversary'), theme = arg('theme', ''), tag = book + (theme ? '-' + theme : '');
const read = (p, enc = 'utf8') => readFileSync(join(ROOT, p), enc);
const dataURL = (p) => `data:${{ '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg' }[extname(p).toLowerCase()]};base64,` + readFileSync(join(ROOT, p)).toString('base64');
const safe = (js) => js.replace(/<\/script/gi, '<\\/script');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const bakedFile = `build/baked-${tag}.json`;
if (!existsSync(join(ROOT, bakedFile))) { console.error(`找不到 ${bakedFile}，先运行：node tools/bake.mjs --book=${book}${theme ? ' --theme=' + theme : ''}`); process.exit(1); }
const baked = JSON.parse(read(bakedFile)), dims = baked.__dims || {}; delete baked.__dims;
const B = (await import(pathToFileURL(join(ROOT, `content/${book}.js`)).href)).default;

// content/book.js 是开发时按网址挑内容的；打包时直接换成选好的那一套
const pickBook = { name: 'pick-book', setup(b) { b.onResolve({ filter: /content\/book\.js$/ }, () => ({ path: join(ROOT, `content/${book}.js`) })); } };
const r = await esbuild.build({ entryPoints: [join(ROOT, 'src/boot.js')], bundle: true, format: 'iife', write: false, minify: true, charset: 'utf8', legalComments: 'none', target: ['chrome80', 'safari14', 'firefox80', 'edge80'], alias: { three: join(ROOT, 'lib/three.module.js') }, plugins: [pickBook], logLevel: 'warning' });
const js = r.outputFiles[0].text;
const pixel = (await esbuild.transform(read('src/pixel.js'), { target: ['chrome80', 'safari14'], charset: 'utf8' })).code;

let html = read('index.html');
const swap = (from, to) => { if (!html.includes(from)) throw new Error('index.html 里找不到：' + from); html = html.replace(from, () => to); };
swap('<script src="src/pixel.js"></script>', `<script>${safe(pixel)}</script>`);
swap(/<script type="importmap">[^<]*<\/script>\n/.exec(html)[0], '');
const boot = { photo: dataURL(B.assets.photo) }; if (B.assets.phone) boot.phone = dataURL(B.assets.phone); // 自己的手机截图（可选）
const sfx = Object.fromEntries(readdirSync(join(ROOT, 'assets/sfx')).filter((f) => f.endsWith('.mp3')).map((f) => [f.slice(0, -4), dataURL('assets/sfx/' + f)])); // 实录音效
const stickerMap = {};
for (const s of [...(B.customStickers || []), ...((B.placedStickers || []).map((x) => x.src))]) {
  if (s && !/^data:|^https?:/i.test(s) && existsSync(join(ROOT, s))) stickerMap[s] = dataURL(s);
}
swap('<script type="module" src="src/boot.js"></script>', `<script>window.__ASSETS=${JSON.stringify(boot)};window.__DIMS=${JSON.stringify(dims)};window.__SFX=${JSON.stringify(sfx)};${Object.keys(stickerMap).length ? `window.__STICKER_MAP=${JSON.stringify(stickerMap)};` : ''}${theme ? `window.__THEME=${JSON.stringify(theme)};` : ''}window.__BAKED={};window.__BAKED_SRC=${JSON.stringify(baked)};</script>\n<script>${safe(js)}</script>`);
// 单文件旁边没有清单和图标：清单去掉，图标写进网页
swap('<link rel="manifest" href="manifest.json">\n', ''); swap('href="assets/icon-180.png"', `href="${dataURL('assets/icon-180.png')}"`);
// 标签页标题、分享卡片
html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(B.meta.title)}</title>`).replace(/(<meta property="og:title" content=")[^"]*"/, `$1${esc(B.meta.title)}"`);
// 不能跑脚本的地方给一句话
swap('<!--plain-->', `<noscript><p style="font:16px/1.6 sans-serif;padding:24px">${esc(B.bookName)}：这本书需要打开 JavaScript 才能翻，换个浏览器试试。</p></noscript>`);
// 等待页：叠一张封面本身的图，加载时看到的就是这本书
if (baked.face0) swap('<span></span></div></div>', `<span></span></div><img alt="" decoding="sync" src="${baked.face0.s}" style="position:absolute;inset:0;width:100%;height:100%;border-radius:inherit;z-index:1"></div>`);

const out = join(ROOT, 'build', `${tag}.html`);
writeFileSync(out, html);
const mb = (n) => (n / 1048576).toFixed(2) + ' MB';
console.log(`wrote build/${tag}.html`, mb(statSync(out).size), '| js', mb(js.length), '| 贴图', Object.keys(baked).length, '张');
