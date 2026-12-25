// 把旧魔法书的皮面（封面、金色遮罩、书脊、铜角、皮子）画好存成图片，开机时直接用，不在手机上现算。
// 用法：先开本地预览（npm run dev 或 python3 tools/serve.py），再 node tools/skin.mjs <名字> "<book=christmas-en&cv=5>" [端口]
import { writeFileSync, readFileSync, existsSync } from 'node:fs'; import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), [name = 'christmas-en', q = 'book=christmas-en&cv=5', port = '8000'] = process.argv.slice(2);
const b = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || undefined, channel: process.env.CHROME_PATH ? undefined : 'chrome' }), p = await b.newPage();
await p.goto(`http://localhost:${port}/index.html?${q}&draw&nopre`, { waitUntil: 'domcontentloaded' });
const out = await p.evaluate(async () => {
  const at = (u) => import(new URL(u, location.href)), T = await at('src/tome.js'), C = await at('src/content.js'), mk = (w, h) => { const c = C.cv(w * T.K, h * T.K), g = c.getContext('2d'); g.scale(T.K, T.K); return [c, g]; };
  const [face, fg] = mk(T.TW, T.TH_), [mask, mg] = mk(T.TW, T.TH_); mg.fillStyle = '#000'; mg.fillRect(0, 0, T.TW, T.TH_); T.windowSkin(fg, mg); const [spine, smask] = T.spineArt(), px = { face, mask, spine, smask, brass: T.brassArt(), hide: T.leather('', ...C.COVER_PX) };
  const fit = (c, w) => { const o = C.cv(w, Math.round(c.height * w / c.width)), g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, o.width, o.height); return o; }; // 封面和皮子存 1280 宽就够清楚，开机少下载一半
  px.face = fit(px.face, 1280); px.hide = fit(px.hide, 1280);
  return { sig: T.skinSig(), img: Object.fromEntries(Object.entries(px).map(([k, c]) => [k, c.toDataURL('image/webp', /mask|face/.test(k) ? 0.7 : k === 'hide' ? 0.66 : 0.75)])) };
});
await b.close();
for (const [k, u] of Object.entries(out.img)) { const d = Buffer.from(u.split(',')[1], 'base64'); writeFileSync(join(ROOT, `assets/cover/${name}-${k}.webp`), d); console.log(k, Math.round(d.length / 1024) + ' KB'); }
const f = join(ROOT, 'assets/cover/skins.js'), old = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8').match(/export default (\{[\s\S]*\});/)[1]) : {};
for (const k in old) if (old[k] === name) delete old[k]; old[out.sig] = name;
writeFileSync(f, `// 由 tools/skin.mjs 生成：哪几个字、哪种皮色已经有存好的图片\nexport default ${JSON.stringify(old, null, 2)};\n`); console.log(out.sig);
