// 第一步：用本机的 Chrome 打开 ?bake，把每一页、每个立体件画好的图存成 build/baked-<book>.json。
// 用法：node tools/bake.mjs [--book=anniversary] [--theme=spring]
// 会自己在 8799 端口开一个临时服务器，画完就关。用的是电脑上装的 Chrome；没装 Chrome 就设 CHROME_PATH 指向任意 Chromium 内核浏览器。
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) || '').split('=')[1] || d;
const book = arg('book', 'anniversary'), theme = arg('theme', ''), port = +arg('port', 8799);
const server = spawn(process.platform === 'win32' ? 'python' : 'python3', [join(ROOT, 'tools/serve.py'), ROOT, String(port)], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
try {
  const b = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }), headless: true, args: ['--enable-gpu', '--ignore-gpu-blocklist', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])] });
  const p = await b.newPage({ viewport: { width: 1200, height: 800 } }); p.on('pageerror', (e) => console.log('页面出错：', e.message));
  await p.goto(`http://localhost:${port}/?bake&book=${book}${theme ? '&theme=' + theme : ''}`);
  await p.waitForFunction(() => /^baked/.test(document.title), null, { timeout: 180000 });
  console.log(book + (theme ? ' / ' + theme : ''), '：', await p.title()); await b.close();
} finally { server.kill(); }
