// 画书页要用的图片和字体。立体版（main.js）和图片版（flat.js）用的是同一份。
import * as C from './content.js';
import B from '../content/book.js';
import { PRE, SKIN, skinSig } from './tome.js';
import SKINS from '../assets/cover/skins.js';

export const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); if (/^https?:/.test(src)) i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = rej; i.src = src; });
export const ASSET = window.__ASSETS || { photo: B.assets.photo, phone: B.assets.phone };

// IMG 里填好 photo、cake、wisher.stand……；step(做完几个, 一共几个)
export async function loadPics(IMG, step = () => {}) {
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
  if (C.CV === 5) for (const k of ['cape', 'plain']) pics['clawd_' + k] = `assets/clawd/${k}.webp`;
  const skin = C.CV === 5 && !new URLSearchParams(location.search).has('draw') && SKINS[skinSig()]; if (skin) for (const k of SKIN) pics['skin_' + k] = `assets/cover/${skin}-${k}.webp`; // ?draw：不用存好的，现画（生成图片时用）
  const total = Object.values(pics).filter(Boolean).length + wishEntries.length + stkSrcs.length + wearSrcs.length;
  let done = 0; const bump = () => step(++done, total);
  if (B.assets.wisher) IMG.wisher = {};
  IMG.stickers = []; IMG.wear = []; // wear：夹在书页里、贴在封面上的主题小画
  await Promise.all([
    handJob,
    ...Object.entries(pics).map(async ([k, src]) => { if (src) { const extra = k === 'window' || /^(skin|clawd)_/.test(k); /* 风景版自己的图：缺一张、或者等了 12 秒还没来，就换成程序画的，不影响打开 */ try { IMG[k] = await (extra ? Promise.race([loadImg(src), new Promise((_, no) => setTimeout(no, 12000, new Error('等太久：' + src)))]) : loadImg(src)); } catch (e) { if (!extra) throw e; console.warn('没取到', src); } if (k.startsWith('skin_') && IMG[k]) PRE[k.slice(5)] = IMG[k]; bump(); } }),
    ...wishEntries.map(async ([k, src]) => { IMG.wisher[k] = await loadImg(src); bump(); }),
    ...wearSrcs.map(async (src, i) => { try { IMG.wear[i] = await loadImg(src); } catch (e) { /* 少一张小画不影响打开 */ } bump(); }),
    ...stkSrcs.map(async (src, idx) => { try { IMG.stickers[idx] = await loadImg(src); } catch (e) { /* 外部链接跨域或失效时忽略 */ } bump(); }),
  ]);
  IMG.stickers = IMG.stickers.filter(Boolean);
}
