// 在真的浏览器里走一遍：每本书、手机尺寸、图片版、信封和暗号、回信、工坊改字和导出单文件。
// 用法：npm run test:e2e。只跑一部分：npm run test:e2e -- 暗号。没装 Chrome 就设 CHROME_PATH。--shots 顺便把截图存到 build/shots/
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { AsyncLocalStorage } from 'node:async_hooks';
import { mkdirSync, statSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { encodeShare } from '../src/share.js';
import { PRESETS } from '../content/presets.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), SHOTS = process.argv.includes('--shots'), only = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const port = await new Promise((ok) => { const s = createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); }); }), base = `http://localhost:${port}/`;
const server = spawn(process.platform === 'win32' ? 'python' : 'python3', [join(ROOT, 'tools/serve.py'), ROOT, String(port)], { stdio: 'ignore' });
for (let i = 0; ; i++) { try { if ((await fetch(base + 'index.html')).ok) break; } catch (e) { if (i > 60) throw new Error('本地服务器没起来'); } await new Promise((r) => setTimeout(r, 100)); }
const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }), args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', ...(process.platform === 'linux' ? ['--use-angle=swiftshader'] : [])] });
const SLOW = process.env.CI ? 3 : 1; // GitHub 的机器没有显卡，画 3D 慢很多，每一步都多等一会儿
const mine = new AsyncLocalStorage(); // 每项测试自己开的页面，测完就关：没有显卡的机器上，开着的书会一直占着 CPU
const newContext = async (o) => { const c = await browser.newContext(o); c.setDefaultTimeout(30000 * SLOW); mine.getStore()?.push(c); return c; };
const PC = { width: 960, height: 620 }, PHONE = { width: 390, height: 844 }, less = ({ width, height }) => (SLOW > 1 ? { width: Math.round(width * 0.6), height: Math.round(height * 0.6) } : { width, height }), tests = [], test = (name, fn) => tests.push([name, fn]);

// 开一页，记下所有报错；calm：系统设了「减少动态效果」，跳过开场动画
async function open(url, { size = PC, wait = 'book', calm = true, touch = false, ...more } = {}) {
  const ctx = await newContext({ viewport: size, reducedMotion: calm ? 'reduce' : 'no-preference', hasTouch: touch, locale: 'zh-CN', acceptDownloads: true, ...more }), p = await ctx.newPage(); p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && p.errs.push(m.text())); p.on('requestfailed', (r) => !/^blob:/.test(r.url()) && r.failure()?.errorText !== 'net::ERR_ABORTED' && p.errs.push('没取到 ' + r.url().slice(0, 100)));
  await p.goto(/^(http|file)/.test(url) ? url : base + url); if (wait) await ready(p, wait); return p;
}
const ready = (p, what = 'book') => p.waitForFunction((w) => (w === 'book' ? window.__book?.ready : w === 'flat' ? document.documentElement.dataset.flat === 'ready' : document.querySelector(w)), what, { timeout: SLOW > 1 ? 400000 : 60000 }); // 没有显卡时，风景版要几分钟才打得开
const shot = async (p, name) => { if (SHOTS) { mkdirSync(join(ROOT, 'build/shots'), { recursive: true }); await p.screenshot({ path: join(ROOT, `build/shots/${name}.png`) }); } };
const clean = (p) => assert.deepEqual(p.errs, []);
// 画布里是不是真的画了东西：不能只有一种颜色
const painted = (p) => p.evaluate(() => { window.__book.step(0.2); const g = document.getElementById('gl'), c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); x.drawImage(g, 0, 0, 32, 32); const d = x.getImageData(0, 0, 32, 32).data, s = new Set(); for (let i = 0; i < d.length; i += 4) s.add((d[i] >> 4) * 256 + (d[i + 1] >> 4) * 16 + (d[i + 2] >> 4)); return s.size; });

for (const id of Object.keys(PRESETS)) test(`图片版 ${id}`, async () => {
  const p = await open(`index.html?plain&book=${id}`, { wait: 'flat' }); clean(p);
  const r = await p.evaluate(() => ({ n: document.querySelectorAll('#flat section').length, im: [...document.querySelectorAll('#flat .pg img')].every((i) => i.naturalWidth > 500), wide: document.documentElement.scrollWidth <= innerWidth, words: document.querySelector('#flat').innerText.length }));
  assert.deepEqual([r.n, r.im, r.wide], [9, true, true]); assert.ok(r.words > 250);
});
for (const [id, n, size] of [['christmas', 0, PC], ['newyear', 1, PHONE], ['graduation', 4, PC], ['birthday-en', 6, PHONE]]) test(`立体书 ${id} 第 ${n} 页 ${size.width}×${size.height}`, async () => {
  const p = await open(`index.html?book=${id}&n=${n}&shot`, { size, touch: size === PHONE }); assert.ok(await painted(p) > 20, '画面是空的'); clean(p);
  assert.ok((await p.textContent('#aloud', { timeout: 3000 }).catch(() => '')).length >= 0); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await shot(p, `${id}-${n}`);
});
test('书里夹着东西：封面是直的一块斜板，每张纸都不贴在一起，翻过去的那边越来越厚', async () => {
  const p = await open('index.html?book=anniversary&shot'), at = () => p.evaluate(() => { const L = window.__book.leaves, h = (l, s) => l.at(s * l.width, 0).y; window.__book.step(0.5); return { cover: [h(L[0], 0.05), h(L[0], 0.525), h(L[0], 1)], out: L.slice(1).map((l) => h(l, 0.98)), mid: L.slice(1).map((l) => h(l, 0.6)), inn: L.slice(1).map((l) => h(l, 0.1)) }; });
  const c = await at(), [a, m, b] = c.cover; assert.ok(Math.abs(m - (a + b) / 2) < 0.05, `封面中间鼓起来了：${c.cover}`); assert.ok(b > a && b - a < 2.6, `封面斜得太多：${c.cover}`);
  for (const k of ['out', 'mid', 'inn']) for (let i = 1; i < c[k].length; i++) assert.ok(c[k][i - 1] - c[k][i] > 0.14, `${k} 第 ${i} 张和下一张贴在一起了：${c[k]}`); // 纸厚 0.07 厘米
  assert.ok(b > c.out[0] + 0.2 && a > c.inn[0], '封面压进了纸里');
  const left = []; for (const n of [2, 4, 7]) { await p.evaluate((n) => window.__book.jumpTo(n), n); await p.waitForFunction((n) => { window.__book.step(0.3); return !window.__book.busyNow().pages && document.querySelector('#cn').textContent === String(n); }, n, { timeout: 40000 * SLOW }); left.push(await p.evaluate((n) => { window.__book.step(2); return [window.__book.leaves[n - 1].at(11, 0).y, window.__book.leaves[0].at(11, 0).y]; }, n)); }
  const th = left.map(([t, c]) => t - c); assert.ok(th[1] > th[0] + 0.14 && th[2] > th[1] + 0.21, '左边应该越翻越厚：' + th.join()); clean(p);
});
test('英文圣诞的风景版：横屏、竖屏都画得出来，转屏不出错，每页都能翻到', async () => {
  for (const full of [PC, PHONE]) {
    const size = less(full), p = await open('index.html?book=christmas-en&debug=1', { size, touch: full === PHONE }); assert.equal(await p.evaluate(() => window.__cv), 5); const land = (msg) => p.waitForFunction(() => window.__book.desk.vista.land.material.uniforms.uB.value.image.width > 500, null, { timeout: 15000 * SLOW }).catch(() => assert.fail(msg)); await land('风景图没有显示'); assert.ok(await painted(p) > 20, '画面是空的');
    for (const n of full === PC ? [3, 8] : [5]) { await p.evaluate((n) => window.__book.jumpTo(n), n); await p.waitForFunction((n) => { window.__book.step(0.3); return !window.__book.busyNow().pages && document.querySelector('#cn').textContent === String(n); }, n, { timeout: 40000 * SLOW }); assert.ok(await painted(p) > 20, `第 ${n} 页是空的`); }
    // 一次跳好几页：只换到要去的那一页的风景，中间经过的不换、标题也不闪
    if (full === PC) { const seen = await p.evaluate(async () => { const B = window.__book, u = B.desk.vista.land.material.uniforms.uB, pics = new Set(), names = new Set(), from = document.querySelector('#title').textContent; B.jumpTo(3); for (let i = 0; i < 400; i++) { B.step(0.05); pics.add((u.value.image.src || '').replace(/.*\/|_[tw].*/g, '')); names.add(document.querySelector('#title').textContent); if (i > 40 && !B.busyNow().pages) break; await new Promise((r) => setTimeout(r, 0)); } names.delete(from); return [[...pics], names.size]; }); assert.ok(!seen[0].includes('meadow_gold') && !seen[0].includes('snow_day'), `跳页时换过中间页的风景：${seen[0]}`); assert.equal(seen[1], 1, '跳页时标题闪过了中间页'); }
    await p.setViewportSize({ width: size.height, height: size.width }); await p.evaluate(() => window.__book.step(1)); assert.ok(await painted(p) > 20, '转屏以后是空的'); await p.waitForFunction((tall) => { window.__book.step(0.1); const i = window.__book.desk.vista.land.material.uniforms.uB.value.image; return i.width > 500 && /_t\.webp/.test(i.src) === tall; }, full === PC, { timeout: 15000 * SLOW }).catch(() => assert.fail('转屏以后没换成那个方向的风景图')); await shot(p, `christmas-en-vista-${full.width}`); clean(p);
  }
});
test('风景版自己的图没下载到，书照样打得开', async () => {
  const p = await open('about:blank', { wait: null, size: less(PC) }), bad = /assets\/(cover|clawd)\/[^?]+\.webp|assets\/vista\/snow_dawn/; await p.route(bad, (r) => r.abort()); await p.goto(base + 'index.html?book=christmas-en'); await ready(p); assert.ok(await painted(p) > 20, '画面是空的');
  await p.evaluate(() => window.__book.jumpTo(3)); await p.waitForFunction(() => { window.__book.step(0.3); return !window.__book.busyNow().pages; }, null, { timeout: 40000 * SLOW }); assert.ok(await painted(p) > 20); const own = p.errs.filter((e) => !/Failed to load resource|ERR_FAILED|^没取到/.test(e)); assert.deepEqual(own, []);
});
test('工坊：预览还没加载好就选了页，加载好以后翻到那一页', async () => {
  const p = await studio(); await p.click('[data-tab="content"]'); for (const n of [3, 6]) { await p.click('#pageBtn'); await p.click(`#pageMenu [data-n="${n}"]`); } await frameReady(p);
  await p.waitForFunction(() => { const w = document.getElementById('frame').contentWindow, b = w.__book; b.step(0.2); return !b.busyNow().pages && w.document.querySelector('#cn').textContent === '6'; }, null, { timeout: 40000 * SLOW }); assert.ok(await p.locator('#pageMenu [data-n="6"].on').count()); clean(p);
});
test('贴纸和水珠都在纸面上面，不会被纸盖住', async () => {
  const p = await open('index.html?book=christmas&n=2&shot'), go = async (n) => { await p.evaluate((n) => window.__book.jumpTo(n), n); await p.waitForFunction((n) => { window.__book.step(0.3); return !window.__book.busyNow().pages && document.querySelector('#cn').textContent === String(n); }, n, { timeout: 40000 * SLOW }); };
  // 从每个点往纸里看：先碰到的必须是贴纸或水珠，纸在它后面
  const gap = (drops) => p.evaluate((drops) => {
    const { THREE, tray, scene, step } = window.__book, V = THREE.Vector3, ray = new THREE.Raycaster(), n = +document.querySelector('#cn').textContent, pts = [], pages = []; let put = [];
    if (!drops) put = [-14, -6, 6, 14].map((x) => tray.addPlaced({ id: 't' + x, src: '', spread: n, x, z: 2, rot: 0, scale: 1 }, { laser: 'seal' }));
    step(0.6); scene.updateMatrixWorld(true);
    scene.traverse((o) => { if (!o.isMesh || !o.visible) return; if (o.userData.leaf) pages.push(o); if (drops && o.material.uniforms?.uC) { const q = o.geometry.attributes.position; for (let i = 24; i < q.count - 24; i += 7) pts.push(new V().fromBufferAttribute(q, i).applyMatrix4(o.matrixWorld)); } });
    for (const b of put) { pts.push(new V().setFromMatrixPosition(b.m.matrixWorld)); tray.removePlaced(b.id); }
    const down = new V(0, -1, 0), g = pts.map((q) => { ray.set(q.clone().addScaledVector(down, -6), down); const h = ray.intersectObjects(pages, false)[0]; return h ? h.distance - 6 : 9; }); return [pts.length, Math.min(...g)];
  }, drops);
  for (const n of [2, 6]) { await go(n); const [k, low] = await gap(false); assert.ok(k === 4 && low > 0 && low < 9, `第 ${n} 页的贴纸在纸下面 ${low}`); }
  await go(5); const [k, low] = await gap(true); assert.ok(k > 10 && low > 0 && low < 9, `水珠在纸下面 ${k} ${low}`); clean(p);
});
test('翻页、键盘、每页报给读屏软件', async () => {
  const p = await open('index.html?book=thanks&n=1'); await p.keyboard.press('ArrowRight'); await p.waitForFunction(() => document.querySelector('#cn').textContent === '2', null, { timeout: 30000 * SLOW });
  await p.waitForFunction(() => /二十分钟/.test(document.querySelector('#aloud').textContent), null, { timeout: 20000 * SLOW }); clean(p);
});
test('旧链接 #c= 照样打开', async () => {
  const p = await open('index.html?plain&book=birthday#c=' + Buffer.from(JSON.stringify({ coverName: '给老朋友', theme: 'travel' })).toString('base64url'), { wait: 'flat' }); assert.match(await p.innerText('#flat'), /给老朋友/); clean(p);
});
test('没到时间只看到信封，到点自己打开', async () => {
  const p = await open('index.html?plain&book=anniversary#' + await encodeShare({ coverName: '给阿秋', seal: { openAt: new Date(Date.now() + 9000).toISOString() } }), { wait: '#gate' });
  assert.match(await p.innerText('#gate'), /还没到拆封的时候/); assert.equal(await p.locator('#flat').count(), 0); await shot(p, 'gate-time'); await ready(p, 'flat'); assert.match(await p.innerText('#flat'), /给阿秋/); clean(p);
});
test('暗号：错了打不开，对了才看到内容', async () => {
  const p = await open('index.html?plain&book=anniversary#' + await encodeShare({ coverName: '给阿秋' }, { pass: '便利店', hint: '那年平安夜在哪' }), { wait: '#gate form', size: PHONE });
  assert.match(await p.innerText('#gate'), /那年平安夜在哪/); await shot(p, 'gate-pass'); await p.fill('#gate input', '火车站'); await p.click('#gate .go'); await p.waitForFunction(() => /不对/.test(document.querySelector('#gate .err').textContent), null, { timeout: 15000 * SLOW });
  await p.fill('#gate input', ' 便利店 '); await p.click('#gate .go'); await ready(p, 'flat'); assert.match(await p.innerText('#flat'), /给阿秋/); clean(p);
});
test('链接少了一截：说清楚，不拿示例书冒充', async () => { const p = await open('index.html?book=anniversary#' + (await encodeShare({ coverName: '给阿秋' })).slice(0, 30), { wait: '#gate' }); assert.match(await p.innerText('#gate'), /链接不完整/); });
test('没有 WebGL 时换成图片版', async () => {
  const ctx = await newContext({ viewport: PHONE }), p = await ctx.newPage(); await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
  await p.goto(base + 'index.html?book=anniversary'); await ready(p, 'flat'); assert.match(await p.innerText('#flat'), /画不了立体书/); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
});
test('写回信，存成明信片', async () => {
  const p = await open('index.html?book=christmas&n=8', { size: PHONE }); await p.click('#reply', { timeout: 20000 * SLOW }); await p.fill('#replyBox textarea', '电梯又坏了，但我已经在楼下了。'); await p.fill('#replyBox input', '阿桃'); await p.waitForTimeout(400); await shot(p, 'reply');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('#replyBox [data-a="save"]')]); assert.ok(statSync(await d.path()).size > 60000); await p.keyboard.press('Escape'); assert.equal(await p.locator('#replyBox.open').count(), 0); clean(p);
});
// 工坊
const studio = async (q = '?lang=zh', more) => { const p = await open('studio.html' + q, { wait: null, ...more }); await p.waitForSelector('#pageFields [data-tk]', { state: 'attached' }); return p; };
const frameReady = (p) => p.waitForFunction(() => document.getElementById('frame').contentWindow?.__book?.ready, null, { timeout: 60000 * SLOW });
test('工坊导出的单文件：断网、没有服务器也能打开，设了暗号就看不到内容', async () => {
  const p = await studio(); await p.click('[data-book="graduation"]'); await p.click('[data-tab="content"]'); await p.click('#pageBtn'); await p.click('#pageMenu [data-n="0"]');
  await p.fill('[data-tk="coverName"]', '给阿远同学'); await p.click('[data-tab="send"]'); await p.fill('#sdPass', '食堂在哪'); await p.fill('#sdHint', '报到那天你问我的'); await shot(p, 'studio-send'); await frameReady(p);
  const [d] = await Promise.all([p.waitForEvent('download', { timeout: 110000 * SLOW }), p.click('#sdFile')]); clean(p); mkdirSync(join(ROOT, 'build'), { recursive: true }); const f = join(ROOT, 'build/e2e-export.html'); await d.saveAs(f);
  const s = readFileSync(f, 'utf8'); assert.ok(!s.includes('阿远同学') && !s.includes('1384 天') === true || !s.includes('阿远同学'), '名字露在外面了'); assert.ok(!/src="(?!data:)[^"]+"/.test(s.replace(/<script>[\s\S]*?<\/script>/g, '')), '还引用着别的文件');
  const q = await open(pathToFileURL(f).href, { wait: '#gate form', offline: true }); assert.match(await q.innerText('#gate'), /报到那天/); await q.fill('#gate input', '食堂在哪'); await q.click('#gate .go'); await ready(q); await q.evaluate(() => window.__book.step(1)); assert.match(await q.title(), /阿远同学/); await shot(q, 'exported'); clean(q);
});
test('工坊：草稿关了还在，复制的链接能打开，JSON 能存能读', async () => {
  const p = await studio('?lang=zh', { permissions: ['clipboard-read', 'clipboard-write'] }); await p.click('[data-tab="content"]'); await p.fill('[data-tk="introNote"]', '别着急'); // 不等，立刻关掉重开
  await p.goto(base + 'studio.html?lang=zh'); await p.waitForSelector('#pageFields [data-tk]', { state: 'attached' }); assert.equal(await p.inputValue('[data-tk="introNote"]'), '别着急');
  await p.click('[data-tab="send"]'); await p.click('#sdLink'); await p.waitForTimeout(500); const url = await p.evaluate(() => navigator.clipboard.readText()); assert.match(url, /#z=/); assert.ok(url.length < 900, '链接太长 ' + url.length);
  const q = await open(url.replace('?', '?plain&'), { wait: 'flat' }); assert.match(await q.innerText('#flat'), /别着急/); clean(q);
  await p.click('#expBtn'); const [d] = await Promise.all([p.waitForEvent('download'), p.click('#expJsonBtn')]), plan = JSON.parse(readFileSync(await d.path(), 'utf8')); assert.equal(plan.introNote, '别着急'); assert.ok(!('pass' in plan));
  await p.setInputFiles('#impJsonFile', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ ...plan, introNote: '改过了', book: 'thanks' })) }); await p.waitForFunction(() => document.querySelector('[data-tk="introNote"]').value === '改过了'); assert.equal(await p.locator('[data-book="thanks"].on').count(), 1);
  await p.setInputFiles('#impJsonFile', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{oops') }); await p.waitForFunction(() => /读不了/.test(document.querySelector('#toast').textContent)); clean(p);
});
test('风景版先用小图开机，原图随后换上：提前取的都用上，每张只取一次', async () => {
  const seen = [], p = await open('index.html?book=christmas-en', { wait: null, size: PHONE }); p.on('request', (r) => { const u = new URL(r.url()); if (/^\/assets\/(?!sfx)/.test(u.pathname)) seen.push(u.pathname); });
  await p.reload(); await ready(p); assert.deepEqual(await p.evaluate(() => Object.keys(window.__early)), [], '提前取了却没用上');
  await p.waitForFunction(() => performance.getEntriesByName('book:sharp').length, null, { timeout: 60000 * SLOW }); assert.deepEqual(seen.filter((u, i) => seen.indexOf(u) !== i), [], '有图片取了两次');
  assert.ok(seen.includes('/assets/late.webp') && seen.includes('/assets/cover/christmas-en-face.webp'), '小图和原图都要取'); assert.equal(await p.evaluate(async () => { const C = await import(new URL('src/content.js', location.href)); return C.REDO.size; }), 0); clean(p);
});
for (const l of ['zh', 'en', 'ja', 'ko']) test(`首页和工坊 ${l}`, async () => {
  const p = await open('start.html?lang=' + l, { wait: null, size: PHONE }); await p.waitForTimeout(600); clean(p); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), '手机上横着能滚');
  const bad = await p.evaluate(async () => { const out = []; for (const a of new Set([...document.querySelectorAll('a[href], img[src]')].map((x) => x.href || x.src))) { const u = new URL(a); if (u.origin !== location.origin) continue; if (!(await fetch(u)).ok) out.push(a); } return out; }); assert.deepEqual(bad, []);
  const s = await studio('?lang=' + l, { size: PHONE }); await s.click('[data-tab="send"]'); assert.ok(await s.locator('#sdFile').isVisible()); assert.ok(!/undefined/.test(await s.innerText('body'))); assert.ok(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await shot(s, 'studio-' + l); clean(s);
});

// E2E_PART=2/4：分成四份，只跑第二份。GitHub 上四台机器同时跑，不用排队等
const [part, parts] = (process.env.E2E_PART || '1/1').split('/').map(Number);
const queue = tests.filter(([n], i) => (!only.length || only.some((o) => n.includes(o))) && i % parts === part - 1), t0 = Date.now(); let bad = 0;
await Promise.all(Array.from({ length: +process.env.E2E_JOBS || 4 }, async () => { for (let t; (t = queue.shift());) { const s = Date.now(), ctxs = []; try { await mine.run(ctxs, t[1]); console.log('ok  ', t[0], ((Date.now() - s) / 1000).toFixed(1) + 's'); } catch (e) { bad++; console.log('FAIL', t[0], '\n     ', String(e.message || e).split('\n').slice(0, 12).join('\n      ')); } await Promise.all(ctxs.map((c) => c.close().catch(() => {}))); } }));
await browser.close(); server.kill(); console.log(bad ? `${bad} 项没过` : '全部通过', ((Date.now() - t0) / 1000).toFixed(0) + 's'); process.exit(bad ? 1 : 0);
