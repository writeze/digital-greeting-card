import test from 'node:test';
import assert from 'node:assert/strict';
import { surf, setSurf, lift, bow, Sheet } from '../../src/sheet.js';

new Sheet(19, 26); // 定下纸有多宽
test('厚卡纸压得平：书脊边低一点点，离开书脊以后一直是平的，不会中间鼓起来', () => {
  const p = setSurf({}, 3, 0.6, 0, 0.4), y = [0, 6, 11.4, 19].map((x) => surf(p, x));
  assert.ok(y[0] < y[1] && y[1] - y[0] < 0.15, y.join()); assert.equal(y[1], y[2]); assert.equal(y[2], y[3]);
});
test('没夹东西时和以前一样是平的', () => { const p = setSurf({}, 2, 0.6, 0, 0); assert.equal(surf(p, 1), 2); assert.equal(surf(p, 18), 2); });
test('上下两张纸哪儿都不会碰到', () => {
  const gap = 0.05, TH = 0.42, lo = setSurf({}, 2, 0.6, 1, 0.2), hi = setSurf({}, 2 + TH + gap, 0.6, 1, 0.2 + gap);
  for (let x = 4; x <= 19; x += 0.5) for (let v = 0; v <= 1; v += 0.1) { const a = surf(lo, x) + lift(x / 19, v, gap * 0.4, 3), b = surf(hi, x) + lift(x / 19, v, 0, 2); assert.ok(b - a > TH - 0.02, `x=${x} v=${v} 差 ${b - a}`); }
  assert.ok(Math.abs(bow(0) - 0.7) < 1e-9);
});
