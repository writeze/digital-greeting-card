// 升级 three.js：npm i -D three@版本，再 npm run vendor。把它打成一个文件放进 lib/，网页直接用，不需要 CDN。
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import * as esbuild from 'esbuild';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), v = JSON.parse(readFileSync(join(ROOT, 'node_modules/three/package.json'), 'utf8')).version;
await esbuild.build({ stdin: { contents: "export * from 'three';", resolveDir: ROOT }, bundle: true, format: 'esm', minify: true, legalComments: 'inline', banner: { js: `/* three.js ${v} (MIT), bundled by tools/vendor.mjs */` }, outfile: join(ROOT, 'lib/three.module.js'), logLevel: 'info' });
