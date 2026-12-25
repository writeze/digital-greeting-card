// 画书页要用的图片和字体。立体版（main.js）和图片版（flat.js）用的是同一份。
import * as C from './content.js';
import B from '../content/book.js';
import { PRE, SKIN, skinSig } from './tome.js';
import SKINS from '../assets/cover/skins.js';
import LATE from '../assets/late.js';

// index.html 在下载程序的同时已经开始取的图（window.__early），接着用，不再请求第二次
export const loadImg = (src) => new Promise((res, rej) => { const e = window.__early?.[src]; if (e) { delete window.__early[src]; if (e.complete && e.naturalWidth) return void res(e); if (!e.complete) { e.onload = () => res(e); e.onerror = () => loadImg(src).then(res, rej); return; } }
  const i = new Image(); if (/^https?:/.test(src)) i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = rej; i.src = src; });
export const ASSET = window.__ASSETS || { photo: B.assets.photo, phone: B.assets.phone };

// 里面几页的图先用缩略图（assets/late.webp，一张几十 KB）放大了顶着，书就能先出现；原图由 loadLater 接着下载
const later = [];
async function small(src, sheet) {
  const r = LATE[src], s = r && await (r[6] ? loadImg(r[6]).catch(() => null) : sheet); // r[6]：封面拱窗直接用加载页那张小的
  if (!s) return loadImg(src);
  const c = C.cv(r[4], r[5]), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(s, r[0], r[1], r[2], r[3], 0, 0, r[4], r[5]); c._late = true; C.REDO.set(c, { on: new Set([c]) }); later.push([src, c]); return c;
}
/** 书出现以后再调用：一张一张把原图取回来，画进同一块画布。each(画布) 在每张画好以后调用。取不到的就留着缩略图 */
export async function loadLater(each) {
  const job = async () => { for (let it; (it = later.shift());) { const [src, c] = it; let im = null; for (let n = 0; n < 3 && !im; n++) { try { im = await loadImg(src); } catch (e) { await new Promise((r) => setTimeout(r, 1500 * (n + 1))); } }
    if (!im) { console.warn('没取到', src); continue; } const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); await each(c, im); } };
  await Promise.all([job(), job(), job()]);
}

// IMG 里填好 photo、cake、wisher.stand……；step(做完几个, 一共几个)；late：里面几页的图先用缩略图
export async function loadPics(IMG, step = () => {}, late = false) {
  // 打包版：页面、立体件、气泡都已经画成图片。这里只登记，用到哪张再解码哪张
  if (window.__BAKED_SRC) {
    for (const [k, o] of Object.entries(window.__BAKED_SRC)) window.__BAKED[k] = { baked: true, key: k, width: o.w, height: o.h, src: o.s, mask: o.m, loops: o.o, texs: [], sp: 99 };
    // 换过贴纸包或自己传过贴纸：页面上的贴纸照样用那几张
    IMG.stickers = Object.keys(window.__BAKED).filter((k) => /^loose:img:\d+$/.test(k)).sort((a, b) => a.slice(10) - b.slice(10)).map((k) => window.__BAKED[k]);
    if (ASSET.phone) IMG.phone = await loadImg(ASSET.phone); // 手机亮屏有倒数，要现画
    return;
  }
  // 手写体：内容文件 assets.handFont 写了路径才去下载（仓库不带字体，不写就不请求，控制台也不会有 404）。450ms 超时兜底
  const handJob = (async () => { const u = B.assets?.handFont; if (!u) return; try { const hand = new FontFace('Hand', `url(${JSON.stringify(String(u))})`); await Promise.race([hand.load(), new Promise((_, rej) => setTimeout(rej, 450))]); document.fonts.add(hand); } catch (e) { /* 用系统楷体 */ } })();
  await Promise.all(['700 40px "Songti SC"', '600 40px "Songti SC"', 'italic 400 40px "Iowan Old Style"', '400 30px "PingFang SC"', '600 30px "PingFang SC"', '400 40px "Kaiti SC"'].map((f) => document.fonts.load(f).catch(() => 0)));
  const pics = { photo: ASSET.photo, phone: ASSET.phone, presenter: B.assets.presenter, cake: 'assets/props/cake.webp', gift: 'assets/props/gift.webp', balloonP: 'assets/props/balloon_pink.webp', balloonR: 'assets/props/balloon_red.webp', baubles: 'assets/props/baubles.webp', window: C.CV === 5 && 'assets/cover/window.webp' };
  const wishEntries = B.assets.wisher ? Object.entries(B.assets.wisher) : [], stkSrcs = C.stickerSources(), wearSrcs = C.STICKER_PACKS[C.TH.cover.wear?.stickers] || [];
  if (C.CV === 5) for (const k of late ? ['cape'] : ['cape', 'plain']) pics['clawd_' + k] = `assets/clawd/${k}.webp`;
  const skin = C.CV === 5 && !new URLSearchParams(location.search).has('draw') && SKINS[skinSig()]; if (skin) for (const k of SKIN) pics['skin_' + k] = `assets/cover/${skin}-${k}.webp`; // ?draw：不用存好的，现画（生成图片时用）
  const total = Object.values(pics).filter(Boolean).length + wishEntries.length + stkSrcs.length + wearSrcs.length;
  let done = 0; const bump = () => step(++done, total);
  const sheet = late ? loadImg('assets/late.webp').catch(() => null) : null, pic = (src) => (late ? small(src, sheet) : loadImg(src));
  if (B.assets.wisher) IMG.wisher = {};
  IMG.stickers = []; IMG.wear = []; // wear：夹在书页里、贴在封面上的主题小画
  await Promise.all([
    handJob,
    ...Object.entries(pics).map(async ([k, src]) => { if (src) { const extra = k === 'window' || /^(skin|clawd)_/.test(k); /* 风景版自己的图：缺一张、或者等了 12 秒还没来，就换成程序画的，不影响打开 */ try { IMG[k] = await (extra ? Promise.race([pic(src), new Promise((_, no) => setTimeout(no, 12000, new Error('等太久：' + src)))]) : pic(src)); } catch (e) { if (!extra) throw e; console.warn('没取到', src); } if (k.startsWith('skin_') && IMG[k]) PRE[k.slice(5)] = IMG[k]; bump(); } }),
    ...wishEntries.map(async ([k, src]) => { IMG.wisher[k] = await pic(src); bump(); }),
    ...wearSrcs.map(async (src, i) => { try { IMG.wear[i] = await loadImg(src); } catch (e) { /* 少一张小画不影响打开 */ } bump(); }),
    ...stkSrcs.map(async (src, idx) => { try { IMG.stickers[idx] = await loadImg(src); } catch (e) { /* 外部链接跨域或失效时忽略 */ } bump(); }),
  ]);
  IMG.stickers = IMG.stickers.filter(Boolean);
}
