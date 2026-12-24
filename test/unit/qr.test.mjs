import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { encodeQR, qrToSvg } from '../../src/qrcode.js';

test('二维码：短链接、长链接都画得出来，太长的明说放不下', () => {
  assert.match(qrToSvg('https://writeze.github.io/digital-greeting-card/?theme=christmas').svg, /<svg/);
  assert.ok(encodeQR('https://writeze.github.io/digital-greeting-card/index.html#z=' + 'A'.repeat(420)).version >= 10);
  assert.equal(encodeQR('A'.repeat(5000)), null);
});
test('三个页面都有分享图', () => { for (const f of ['index.html', 'start.html', 'studio.html']) assert.match(readFileSync(new URL('../../' + f, import.meta.url), 'utf8'), /og:image/, f); });
