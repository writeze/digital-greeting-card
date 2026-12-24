// 把单文件版的脚本编译成 lib/player.js：工坊里的「导出单文件」直接用它，不用装任何东西。
// 改了 src/、content/、themes/ 以后要重新跑：npm run player。--check 只看它是不是最新的（CI 用）。
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// presets：想打包的书不在 content/presets.js 里也行，tools/pack.mjs 用它换成只含那一本
export async function buildPlayer({ book = null } = {}) {
  const swap = { name: 'packed-book', setup(b) {
    b.onResolve({ filter: /content\/book\.js$/ }, () => ({ path: join(ROOT, 'content/packed.js') }));
    if (book) { b.onResolve({ filter: /content\/presets\.js$/ }, () => ({ path: 'one', namespace: 'one-book' })); b.onLoad({ filter: /.*/, namespace: 'one-book' }, () => ({ contents: `export const PRESETS = { ${JSON.stringify(book)}: () => import(${JSON.stringify(join(ROOT, `content/${book}.js`))}) };`, resolveDir: ROOT })); }
  } };
  const r = await esbuild.build({ entryPoints: [join(ROOT, 'src/player.js')], absWorkingDir: ROOT, bundle: true, format: 'iife', write: false, minify: true, charset: 'utf8', legalComments: 'none', target: ['chrome80', 'safari14.1', 'firefox80', 'edge80'], alias: { three: join(ROOT, 'lib/three.module.js') }, plugins: [swap], logLevel: 'warning' });
  return r.outputFiles[0].text;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const out = join(ROOT, 'lib/player.js'), js = '// 自动生成，别手改：npm run player。three.js（MIT）等许可见 LICENSE 和 NOTICE-ASSETS.md\n' + await buildPlayer(), check = process.argv.includes('--check');
  if (check) { if (!existsSync(out) || readFileSync(out, 'utf8') !== js) { console.error('lib/player.js 不是最新的，运行 npm run player 再提交'); process.exit(1); } console.log('lib/player.js 是最新的'); }
  else { writeFileSync(out, js); console.log('wrote lib/player.js', (js.length / 1048576).toFixed(2), 'MB'); }
}
