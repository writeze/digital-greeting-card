// 单文件版的入口。工坊里的「导出单文件」和 tools/pack.mjs 用的都是它，编译结果是 lib/player.js（npm run player）。
// 网页里事先放好的东西：
//   __CARD    { book, cfg }：哪本书、改了什么
//   __BAKED_SRC / __DIMS / __ASSETS / __SFX / __STICKER_MAP：画好的图、照片、音效
//   __SEALED  { hint, openAt, en, theme, data }：设了暗号时，除音效外上面的东西都加密放在 data 里
import { PRESETS } from '../content/presets.js';
import { clone } from '../content/names.js';
import { applyOverrides } from '../content/apply.js';
import { askPass } from './gate.js';
import { unseal, fromB64 } from './share.js';

(async function () {
  const S = window.__SEALED;
  if (S) {
    const data = fromB64(S.data); S.data = null;
    Object.assign(window, await askPass({ ...S, open: async (pass) => { const d = await unseal(data, pass); return d && JSON.parse(new TextDecoder().decode(d)); } }));
  }
  const { book, cfg } = window.__CARD;
  window.__BAKED = {};
  window.__BOOK = applyOverrides(clone((await PRESETS[book]()).default), cfg);
  await import('./boot.js');
})();
