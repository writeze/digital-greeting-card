import test from 'node:test';
import assert from 'node:assert/strict';
import { encodeShare, readShare, seal, unseal, cleanPass, toB64 } from '../../src/share.js';

const cfg = { theme: 'spring', coverName: '给阿远', wishWished: '去哪儿都顺顺利利，\n想吃食堂就回来。', decor: { flags: true } };
test('压缩链接能原样读回来，而且比旧格式短', async () => {
  const s = await encodeShare(cfg); assert.match(s, /^z=[\w-]+$/);
  assert.deepEqual((await readShare('#' + s)).cfg, cfg);
  const long = { ...cfg, backText: '同桌一千三百八十四天。'.repeat(30) }; assert.ok((await encodeShare(long)).length < Buffer.from(JSON.stringify(long)).toString('base64').length / 2);
});
test('1.x 发出去的 #c= 链接照样能打开', async () => {
  const old = Buffer.from(JSON.stringify(cfg)).toString('base64url'); assert.deepEqual((await readShare('#c=' + old)).cfg, cfg);
});
test('暗号：对了才解得开，全角、大小写、空格不影响', async () => {
  const s = await encodeShare({ ...cfg, seal: { openAt: '2027-02-14T00:00:00.000Z' } }, { pass: 'Red Rat', hint: '那只老鼠' }), got = await readShare('#' + s);
  assert.equal(got.locked, true); assert.equal(got.hint, '那只老鼠'); assert.equal(got.openAt, '2027-02-14T00:00:00.000Z');
  assert.equal(await got.open('red cat'), null); assert.equal((await got.open('  ｒed rat ')).coverName, '给阿远');
  assert.ok(!Buffer.from(s.split('.')[0].slice(2), 'base64url').toString().includes('阿远'), '名字不能出现在没加密的部分');
});
test('同一个内容、同一个暗号，两次加密结果不同', async () => { const a = await seal(new Uint8Array([1, 2, 3]), 'x'), b = await seal(new Uint8Array([1, 2, 3]), 'x'); assert.notEqual(toB64(a), toB64(b)); assert.deepEqual([...await unseal(a, 'x')], [1, 2, 3]); });
test('链接被截断、被改坏：说坏了，不报错', async () => {
  const s = await encodeShare(cfg), e = await encodeShare(cfg, { pass: 'abc' });
  for (const h of ['#' + s.slice(0, 40), '#c=%%%', '#c=AAAA', '#z=AAAA', '#' + e.slice(0, 30), '#e=abc']) { const r = await readShare(h); assert.ok(r === null || r.broken, h); }
  assert.equal(await readShare(''), null); assert.equal(await readShare('#page3'), null);
});
test('解开后大得离谱的压缩包不收', async () => {
  const z = new Uint8Array(await new Response(new Blob([JSON.stringify({ a: 'x'.repeat(5e6) })]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
  assert.equal((await readShare('#z=' + Buffer.from(z).toString('base64url'))).broken, true);
});
test('cleanPass', () => { assert.equal(cleanPass(' ＡＢ '), 'ab'); assert.equal(cleanPass(null), ''); });
