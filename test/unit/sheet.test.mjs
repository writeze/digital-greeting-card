import test from 'node:test';
import assert from 'node:assert/strict';
import { surf, setSurf, lift, bow, Sheet } from '../../src/sheet.js';

new Sheet(19, 26); // 定下纸有多宽
test('夹着东西的一摞纸：中间最鼓，书脊最扁，书口收一点但还是撑着', () => {
  const p = setSurf({}, 3, 0.6, 0, 1.5), y = [0, 4, 11.4, 19].map((x) => surf(p, x));
  assert.ok(y[0] < y[1] && y[1] < y[2] && y[3] < y[2] && y[3] > y[1], y.join()); assert.ok(Math.abs(y[2] - 3) < 1e-9);
});
test('没夹东西时和以前一样是平的', () => { const p = setSurf({}, 2, 0.6, 0, 0); assert.equal(surf(p, 1), 2); assert.equal(surf(p, 18), 2); });
test('上下两张纸哪儿都不会碰到', () => {
  const gap = 0.2, TH = 0.16, lo = setSurf({}, 2, 0.6, 1, 0.8), hi = setSurf({}, 2 + TH + gap, 0.6, 1, 0.8 + gap);
  for (let x = 4; x <= 19; x += 0.5) for (let v = 0; v <= 1; v += 0.1) { const a = surf(lo, x) + lift(x / 19, v, gap * 0.7, 3), b = surf(hi, x) + lift(x / 19, v, 0, 2); assert.ok(b - a > TH - 0.02, `x=${x} v=${v} 差 ${b - a}`); }
  assert.ok(Math.abs(bow(0) - 0.4) < 1e-9);
});
