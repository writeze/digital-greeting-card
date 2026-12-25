import test from 'node:test';
import assert from 'node:assert/strict';
import { surf, setSurf, lift, bow, BOW, Sheet } from '../../src/sheet.js';

new Sheet(19, 26); // 定下纸有多宽
test('书页里夹着东西：书脊那边订死、书口撑开，从里到外一直往上，中间不会鼓得比书口还高', () => {
  const p = setSurf({}, 3, 0.6, 0, 0.4), y = Array.from({ length: 20 }, (_, i) => surf(p, i));
  for (let i = 1; i < y.length; i++) assert.ok(y[i] >= y[i - 1] - 1e-9, `离书脊 ${i} 厘米处往下掉了：${y[i - 1]} → ${y[i]}`);
  assert.equal(Math.max(...y), y[19]); assert.equal(y[19], 3); assert.ok(y[19] - y[0] <= 0.4 * (1 - BOW) + 1e-9, y.join());
});
test('没夹东西时和以前一样是平的', () => { const p = setSurf({}, 2, 0.6, 0, 0); assert.equal(surf(p, 1), 2); assert.equal(surf(p, 18), 2); });
test('上下两张纸哪儿都不会碰到', () => {
  const gap = 0.05, TH = 0.42, lo = setSurf({}, 2, 0.6, 1, 0.2), hi = setSurf({}, 2 + TH + gap, 0.6, 1, 0.2 + gap);
  for (let x = 4; x <= 19; x += 0.5) for (let v = 0; v <= 1; v += 0.1) { const a = surf(lo, x) + lift(x / 19, v, gap * 0.4, 3), b = surf(hi, x) + lift(x / 19, v, 0, 2); assert.ok(b - a > TH - 0.02, `x=${x} v=${v} 差 ${b - a}`); }
  assert.ok(Math.abs(bow(0) - BOW) < 1e-9); assert.ok(BOW >= 0.45, '书脊那边的缝不能比书口的一半还窄太多，不然两张纸会贴上');
});
