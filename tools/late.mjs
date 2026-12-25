// 开机用的缩略图：里面几页的图片缩到很小，拼成一张。书先用它们装好，原图等书出现以后再下载、重画。
// 换了下面这些图片就重新运行一次：先开本地预览，再 node tools/late.mjs [端口]
import { writeFileSync } from 'node:fs'; import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), port = process.argv[2] || '8000';
const LIST = ['assets/demo/photo.jpg', ...['cake', 'gift', 'balloon_pink', 'balloon_red', 'baubles'].map((k) => `assets/props/${k}.webp`), 'assets/characters/boy.webp', ...['stand', 'wish', 'happy', 'wave'].map((k) => `assets/characters/girl/${k}.webp`), 'assets/cover/christmas-en-hide.webp'];
const b = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || undefined, channel: process.env.CHROME_PATH ? undefined : 'chrome' }), p = await b.newPage();
await p.goto(`http://localhost:${port}/package.json`); const out = await p.evaluate(async (list) => {
  const sizeOf = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok([i.naturalWidth, i.naturalHeight]); i.onerror = no; i.src = u; });
  const ims = await Promise.all(list.map((s) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(s)); i.src = '/' + s; }))), SIDE = 168, W = 720, map = {}; let x = 0, y = 0, row = 0; const at = [];
  ims.forEach((im, i) => { const k = SIDE / Math.max(im.naturalWidth, im.naturalHeight), w = Math.round(im.naturalWidth * k), h = Math.round(im.naturalHeight * k); if (x + w + 4 > W) { x = 0; y += row; row = 0; } at.push([im, x + 2, y + 2, w, h]); map[list[i]] = [x + 2, y + 2, w, h, im.naturalWidth, im.naturalHeight]; x += w + 4; row = Math.max(row, h + 4); });
  const c = document.createElement('canvas'); c.width = W; c.height = y + row; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  for (const [im, x0, y0, w, h] of at) { let s = im, sw = im.naturalWidth, sh = im.naturalHeight; while (sw > w * 2) { const q = document.createElement('canvas'); q.width = sw = Math.round(sw / 2); q.height = sh = Math.round(sh / 2); const r = q.getContext('2d'); r.imageSmoothingQuality = 'high'; r.drawImage(s, 0, 0, sw, sh); s = q; } g.drawImage(s, x0, y0, w, h); }
  for (const k of ['cover/window', 'cover/christmas-en-face', 'cover/christmas-en-spine', 'clawd/cape']) { const s = `assets/${k}-s.webp`, a = await sizeOf('/' + s), z = await sizeOf(`/assets/${k}.webp`); map[`assets/${k}.webp`] = [0, 0, ...a, ...z, s]; } // 封面、书脊、披风一开始就看得见，用各自的小图（名字带 -s），不拼进来
  return { map, url: c.toDataURL('image/webp', 0.72) };
}, LIST);
await b.close(); const d = Buffer.from(out.url.split(',')[1], 'base64'); writeFileSync(join(ROOT, 'assets/late.webp'), d);
writeFileSync(join(ROOT, 'assets/late.js'), `// 由 tools/late.mjs 生成：每张图在 late.webp 里的位置（左、上、宽、高）和原图的宽高\nexport default ${JSON.stringify(out.map, null, 1).replace(/\n  +|\n (?=\])/g, ' ')};\n`); console.log('assets/late.webp', Math.round(d.length / 1024) + ' KB');
