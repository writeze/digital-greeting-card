import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, normalize, join } from 'node:path';

const seen = new Set();
function walk(p) {
  p = normalize(p); if (seen.has(p) || !p.endsWith('.js')) return; seen.add(p); if (p.startsWith('lib')) return;
  for (const m of readFileSync(p, 'utf8').matchAll(/^(?:import|export)\s(?:[^;'"()]*?\sfrom\s+)?['"]([^'"]+\.js|three)['"]/gm)) walk(m[1] === 'three' ? 'lib/three.module.js' : join(dirname(p), m[1]));
}
test('index.html 里预先下载的模块，和程序实际用到的一个不多、一个不少', () => {
  walk('src/main.js');
  const list = [...readFileSync('index.html', 'utf8').matchAll(/<link rel="modulepreload" href="([^"]+)">/g)].map((m) => m[1]);
  assert.deepEqual([...list].sort(), [...seen].sort());
});
