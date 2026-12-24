// 第二步：打包成一个 HTML 文件。脚本、three.js、画好的贴图、照片全部内嵌，双击或者放到任何静态托管上都能打开。
// 用法：先 node tools/bake.mjs --book=anniversary，再 node tools/pack.mjs --book=anniversary [--theme=spring] [--config=方案.json]
//   --open-at=2027-02-14T00:00  到这个时间才能拆封（用这台电脑的时区）
//   --pass=暗号 --hint=提示     用暗号加密，没有暗号打不开，也看不到里面写了什么
// 输出 build/<book>.html（带主题时是 build/<book>-<theme>.html，用方案时跟方案同名）。
import { readFileSync, writeFileSync, statSync, existsSync } from 'node:fs';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { options } from './options.mjs';
import { buildPlayer } from './player.mjs';
import { onefile, slim, SFX } from '../src/onefile.js';
import { seal, toB64 } from '../src/share.js';
import { applyOverrides } from '../content/apply.js';
import { clone } from '../content/names.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), { book, theme, tag, cfg: plan, arg } = options();
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const TYPES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };
const dataURL = (p) => (/^data:/i.test(p) ? p : `data:${TYPES[extname(p).toLowerCase()]};base64,` + readFileSync(join(ROOT, p)).toString('base64'));

const bakedFile = `build/baked-${tag}.json`;
if (!existsSync(join(ROOT, bakedFile))) { console.error(`找不到 ${bakedFile}，先运行：node tools/bake.mjs ${process.argv.slice(2).filter((a) => /^--(book|theme|config)=/.test(a)).join(' ') || '--book=' + book}`); process.exit(1); }
const baked = JSON.parse(read(bakedFile)), dims = baked.__dims || {}; delete baked.__dims;
const cfg = { ...(plan || {}), year: plan?.year || new Date().getFullYear() }; if (theme) cfg.theme = theme;
const pass = arg('pass', plan?.lock?.pass || ''), hint = arg('hint', plan?.lock?.hint || ''), at = arg('open-at');
if (at) { const t = new Date(at); if (isNaN(t)) { console.error('看不懂 --open-at，写成 2027-02-14T00:00 这样'); process.exit(1); } cfg.seal = { openAt: t.toISOString() }; }
const B = applyOverrides(clone((await import(pathToFileURL(join(ROOT, `content/${book}.js`)).href)).default), cfg), en = B.lang === 'en';

const assets = { photo: dataURL(B.assets.photo) }; if (B.assets.phone) assets.phone = dataURL(B.assets.phone); // 自己的手机截图（可选）
const stickers = {};
for (const { src: s } of B.placedStickers || []) if (/^assets\//.test(s) && existsSync(join(ROOT, s))) stickers[s] = dataURL(s);
const data = { __CARD: { book, cfg: slim(cfg) }, __BAKED_SRC: baked, __DIMS: dims, __ASSETS: assets, __STICKER_MAP: Object.keys(stickers).length ? stickers : undefined };
const sealed = pass ? { hint, openAt: cfg.seal?.openAt, en, theme: B.theme, data: toB64(await seal(new TextEncoder().encode(JSON.stringify(data)), pass)) } : null;

const js = await buildPlayer({ book });
const html = onefile({ html: read('index.html'), js, pixel: read('src/pixel.js'), icon: dataURL('assets/icon-180.png'), sfx: Object.fromEntries(SFX.map((n) => [n, dataURL(`assets/sfx/${n}.mp3`)])), data, sealed, title: B.meta.title, en });
const out = join(ROOT, 'build', `${tag}.html`);
writeFileSync(out, html);
const mb = (n) => (n / 1048576).toFixed(2) + ' MB';
console.log(`wrote build/${tag}.html`, mb(statSync(out).size), '| js', mb(js.length), '| 贴图', Object.keys(baked).length, '张', sealed ? '| 已加密' : '', cfg.seal ? '| 拆封时间 ' + new Date(cfg.seal.openAt).toLocaleString() : '');
