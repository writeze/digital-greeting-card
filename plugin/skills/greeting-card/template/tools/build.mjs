// 一条命令打好单文件：先 bake 再 pack，参数原样传过去。
// 用法：npm run build -- --book=christmas（或 --config=方案.json --pass=暗号）。不写参数打纪念日和生日两本，--all 打全部底板。
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { PRESETS } from '../content/presets.js';
const args = process.argv.slice(2).filter((a) => a !== '--all'), one = args.some((a) => /^--(book|config)=/.test(a));
for (const b of one ? [null] : process.argv.includes('--all') ? Object.keys(PRESETS) : ['anniversary', 'birthday']) for (const t of ['bake', 'pack']) {
  const r = spawnSync(process.execPath, [fileURLToPath(new URL(`${t}.mjs`, import.meta.url)), ...args, ...(b ? [`--book=${b}`] : [])], { stdio: 'inherit' }); if (r.status) process.exit(r.status);
}
