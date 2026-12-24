// 第一步：用本机的 Chrome 打开 ?bake，把每一页、每个立体件画好的图存成 build/baked-<book>.json。
// 用法：node tools/bake.mjs [--book=anniversary] [--theme=spring] [--config=方案.json]
//   --config：工坊里「导出方案 JSON」存下来的文件，里面写了书和主题，可以不再写 --book、--theme
// 会自己开一个临时服务器，画完就关。用的是电脑上装的 Chrome；没装 Chrome 就设 CHROME_PATH 指向任意 Chromium 内核浏览器。
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { options } from './options.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), { book, theme, tag, cfg, arg } = options();
const freePort = () => new Promise((res) => { const s = createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => res(port)); }); });
const port = +arg('port', 0) || await freePort(), base = `http://localhost:${port}`;
const server = spawn(process.platform === 'win32' ? 'python' : 'python3', [join(ROOT, 'tools/serve.py'), ROOT, String(port)], { stdio: 'ignore' });
server.on('error', () => { console.error('需要 Python 3 来开本地预览'); process.exit(1); });
try {
  for (let i = 0; ; i++) { try { if ((await fetch(base + '/index.html')).ok) break; } catch (e) { if (i > 60) throw new Error('本地服务器没起来'); } await new Promise((r) => setTimeout(r, 100)); }
  const b = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }), headless: true, args: ['--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])] });
  const p = await b.newPage({ viewport: { width: 1200, height: 800 } }); p.on('pageerror', (e) => console.log('页面出错：', e.message));
  if (cfg) await p.addInitScript((c) => { window.__STUDIO = c; }, cfg);
  let baked = null; await p.route('**/bake?*', async (r) => { baked = r.request().postData(); await r.fulfill({ status: 200, body: 'ok' }); }); // 直接在这里收，不经过服务器
  await p.goto(`${base}/?bake&book=${book}${theme ? '&theme=' + theme : ''}`);
  await p.waitForFunction(() => /^baked/.test(document.title), null, { timeout: 180000 });
  mkdirSync(join(ROOT, 'build'), { recursive: true }); writeFileSync(join(ROOT, `build/baked-${tag}.json`), baked);
  console.log(tag, '：', await p.title()); await b.close();
} finally { server.kill(); }
