// 小书：一本能在网页上翻的立体书。
// 单位是厘米。书脊在 x=0，右页 x>0，左页 x<0，z 从远（页上边）-13 到近 +13，桌面 y=0。
// 内页是真的纸：sheet.js 里的质点网格，有重量、有挺度、受空气阻力。封面封底是硬板，绕书脊转。tb 是翻了多少：0 右边，π 左边。
// 立体件的立起程度只由所在跨页的开合角度决定，再过一个带回弹的弹簧。
import * as THREE from 'three';
import { PaperSound } from './paper-sound.js';
import { Foley } from './foley.js';
import * as C from './content.js';
import * as S from './surface.js';
import { readSmall } from './surface.js';
import { buildDesk } from './desk.js';
import { buildProps } from './props.js';
import { buildRig } from './rig.js';
import { LASER } from './foil-art.js';
import { Sheet, NU, NV, BOW, setSurf, surf, lift as curlUp, keepOrder } from './sheet.js';
import { buildScrap } from './scrap.js';
import { relief, LABEL } from './cover-art.js';
import { BANDS, CORNER, PRE, arch, brassArt, cornerPts, spineArt } from './tome.js';
import { buildTray, buildLiquid, LIQ_LAYER, Music, laugh, tilt, askTilt } from './play.js';
import { applyFoil, foilTilt, foilUpdate } from './foil.js';
import { buildGlass } from './glass.js';
import { setupShadows } from './shade.js';
import { loadPics, loadLater, loadImg, ASSET } from './assets.js';
import { setupReply } from './reply.js';
import { spreadText } from './spread-text.js';
import B from '../content/book.js';
Object.assign(window.PIX_CFG || (window.PIX_CFG = {}), { bubs: B.pages.screen.chat, who: B.pages.screen.who, beat: B.pages.screen.beat, stamp: B.pages.screen.stamp, theme: C.TH.pixel });

const { W, D, over } = C.BOOK, SP = C.SP, N = C.NLEAF, CW = W + over, CD = D + over * 2;
const PI = Math.PI, HALF = PI / 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const Q = new URLSearchParams(location.search);
const touch = matchMedia('(pointer: coarse)').matches;
// 被放进别人的网页里（iframe）：竖着的滚动不拦，外面的文章还能往下滑
const EMBED = (() => { try { return window.self !== window.top; } catch (e) { return true; } })(); if (EMBED) document.documentElement.classList.add('embed');
// 窗口尺寸只在 resize 时读一次。每帧读 innerWidth 会让浏览器重新排版，手机上很费时
let VW = innerWidth, VH = innerHeight;
// 画布比可见区域上、下各多出多少（只有 iPhone 的 Safari 有，见 index.html）。CH：画布的高。
// 镜头照旧按可见区域 VW × VH 摆，多出来的是同一个画面往上、往下的延伸
const UNDER = window.__under || { t: 0, b: 0 }; let CH = VH + UNDER.t + UNDER.b;
const $ = (s) => document.querySelector(s);

// ------------------------------------------------------------------ 资源
const IMG = {};
// 让出主线程并允许浏览器完成一帧重绘，避免加载动画卡死（烘焙/虚拟时钟模式下直接跳过）
const breathe = () => (Q.has('bake') || window.__virt?.on ? Promise.resolve() : performance.now() - breathT < 12 ? null : new Promise((r) => { const go = () => { breathT = performance.now(); r(); }; requestAnimationFrame(() => setTimeout(go, 0)); setTimeout(go, 60); })); let breathT = 0; // 一帧里还有时间就接着做，不空等；屏幕画得慢的机器，最多等 60 毫秒
// English books: interface text in English (the Chinese stays the default)
const EN_UI = B.lang === 'en', tx = (zh, en) => (EN_UI ? en : zh);
function setProg(pct, text) {
  const p = $('#loading p'); if ($('#prog')) window.__bind?.(clamp(pct, 4, 100)); // 装订动画跟着进度走，见 index.html
  if (p && text) p.textContent = text;
}
function bytes(u) { const b = atob(u.slice(u.indexOf(',') + 1)), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return a; }
async function loadAll() {
  setProg(10, tx('正在加载素材……', 'Loading pictures…'));
  if (LATE) C.watchLate(true);
  await loadPics(IMG, (done, total) => setProg(10 + Math.round(done / Math.max(1, total) * 22)), LATE);
}
// 风景版那本：里面几页的图先用缩略图，书出现以后再取原图、重画。工坊、截图、打包、测试录制都照旧一次取全
const LATE = C.CV === 5 && !window.__BAKED_SRC && !window.__virt?.on && !['bake', 'shot', 'studio', 'desk', 'draw', 'full'].some((k) => Q.has(k));
async function sharpen() {
  C.watchLate(false); const nap = (ms) => new Promise((r) => setTimeout(r, ms)), swap = new Map(); let line = Promise.resolve();
  loadImg('assets/clawd/plain.webp').then((im) => { IMG.clawd_plain = im; }, () => {});
  await loadLater((c, im) => (line = line.then(async () => { // 翻页、拖动、开场的时候不画，免得顿一下
    for (const r of C.REDO.values()) if (r.on.has(c)) { while (pagesMoving() || pointers.size || intro.on) await nap(80); r.go?.(); for (const q of r.tex || []) { if (!r.go) q.t.image = im; q.t.needsUpdate = true; GPU_Q.add(q); } if (r.go || r.tex) await nap(30); }
    swap.set(c, im);
  })));
  for (const o of [IMG, IMG.wisher || {}, PRE]) for (const k in o) if (swap.has(o[k])) o[k] = swap.get(o[k]); // 垫底的画布用完就放掉，省内存
  for (const c of swap.keys()) c.width = c.height = 0; C.REDO.clear(); mark('sharp');
}
// 图片在后台线程解码（createImageBitmap），不占主线程。先试一下这个浏览器的上下翻转对不对，不对就用普通图片
let bitmapOK = false;
async function testBitmap() {
  try {
    const c = C.cv(1, 2), g = c.getContext('2d'); g.fillStyle = '#f00'; g.fillRect(0, 0, 1, 1); g.fillStyle = '#00f'; g.fillRect(0, 1, 1, 1);
    const blob = await new Promise((r) => c.toBlob(r)), b = await createImageBitmap(blob, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const c2 = C.cv(1, 2), g2 = c2.getContext('2d'); g2.drawImage(b, 0, 0); bitmapOK = g2.getImageData(0, 0, 1, 1).data[2] > 200;
  } catch (e) { bitmapOK = false; }
}
async function decode(h) {
  const src = h.src, mime = src.slice(5, src.indexOf(';')), blob = new Blob([bytes(src)], { type: mime }); h.src = null;
  if (bitmapOK) return createImageBitmap(blob, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  const i = new Image(), u = URL.createObjectURL(blob); i.src = u; try { await i.decode(); } catch (e) { await new Promise((r) => { if (i.complete) r(); else i.onload = i.onerror = r; }); } return i;
}
function upload(h) {
  const size = { width: h.img.width, height: h.img.height }; for (const t of h.texs) { t.image = h.img; if (bitmapOK) t.flipY = false; t.needsUpdate = true; renderer.initTexture(t); if (bitmapOK && h.img.close && !/^say:/.test(h.key)) t.image = size; }
  h.done = true; if (bitmapOK && h.img.close && !/^say:/.test(h.key)) h.img.close();
}
const want = (h) => h.img || h.p || (h.p = h.src ? decode(h).then((b) => { h.img = b; }) : null); // 开始解码
// 没传完的图：离正在看的那一页越近越先传，每帧最多传一张，所以翻页不会被打断
const TODO = new Set(), GPU_Q = new Set(); let todoBusy = 0;
// 送一张图进显卡慢的机器（iPhone 上一张 30 毫秒）：送完歇一会儿；画面在动的时候只送眼前这一页要用的
let feedMs = 0, feedAt = 0;
const hold = (sp) => feedMs > 12 && (performance.now() - feedAt < feedMs * 4 || (sp !== nTurned && (pagesMoving() || pointers.size > 0 || intro.on)));
const timed = (f) => { feedAt = performance.now(); f(); feedAt += feedMs = performance.now() - feedAt; };
function feed() {
  if (TODO.size) {
    const order = [...TODO].sort((a, b) => Math.abs(a.sp - nTurned) - Math.abs(b.sp - nTurned));
    let up = false; for (const h of order) { if (h.img && !up) { if (hold(h.sp)) break; up = true; TODO.delete(h); timed(() => upload(h)); break; } }
    for (const h of order) { if (todoBusy >= 4) break; if (!h.img && !h.p) { todoBusy++; want(h).then(() => { todoBusy--; }); } }
    return;
  }
  if (GPU_Q.size) {
    let best = null, bd = 1e9;
    for (const item of GPU_Q) { const d = Math.abs(item.sp - nTurned); if (d < bd) { bd = d; best = item; } }
    if (best && !hold(best.sp)) { GPU_Q.delete(best); timed(() => renderer.initTexture(best.t)); }
  }
}

// ------------------------------------------------------------------ 渲染器、灯光
const canvas = $('#gl');
const renderer = new THREE.WebGLRenderer({ canvas, context: window.__gl, antialias: true, alpha: true, preserveDrawingBuffer: Q.has('shot') || Q.has('studio') });
// 没有显卡加速的电脑（用处理器算图）：一开始就用低一档的清晰度
const SOFT = (() => { try { const gl = renderer.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); return /swiftshader|llvmpipe|software|basic render/i.test(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); } catch (e) { return false; } })();
// 清晰度：最多 2 倍，总像素有上限（大屏幕不会拖慢）。只有连续几秒都慢，才往下降一档
const dprFor = () => Math.max(1, Math.min(devicePixelRatio || 1, 2, Math.sqrt((touch ? 3.4e6 : 5.4e6) / Math.max(1, VW * CH))));
const quality = { dpr: SOFT ? 1 : dprFor(), ema: 1 / 60, work: 0, t: C.CV === 5 ? -1 : -3, want: 0, jam: 0, n: 0, up: 0, cap: SOFT ? 1 : 2, slow: SOFT }; quality.max = quality.dpr;
renderer.setPixelRatio(quality.dpr); renderer.debug.checkShaderErrors = Q.has('debug');
renderer.outputColorSpace = THREE.SRGBColorSpace;
// ACES 会把浅色纸压灰、把颜色变淡（奶白 #f7f2e8 显示成 #e2ded7）。这本书是印刷品，用 Neutral，印的什么颜色就显示什么颜色
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
const HWSHADE = setupShadows(renderer, Q.get('shade'));
let halted = false; // 换成图片版以后，3D 这边不再算了
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if ((+Q.get('r') || 0) >= 2) { halted = true; window.__plain && window.__plain(); return; } setTimeout(() => { const u = new URL(location.href); u.searchParams.set('n', nTurned); u.searchParams.set('r', (+Q.get('r') || 0) + 1); location.replace(u); }, 600); }); // 手机切后台久了，显存会被系统收走：回来时停在原来那页
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 1, 800);
const MAXANI = renderer.capabilities.getMaxAnisotropy(), ANI = Math.min(touch ? 4 : 8, MAXANI);
// 纸纤维和布纹：法线贴图，只改变受光，不改印刷的颜色。同一张图按不同尺寸平铺（克隆的贴图共用一份显存）
const nrmTex = (c) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = MAXANI; return t; };
const FIBRE = nrmTex(S.paperNormal()), WEAVE = nrmTex(S.clothNormal());
const FIBRE_CM = 6, WEAVE_CM = 1.1; // 一张纤维图对应 6 厘米见方的纸，一张布纹图对应 1.1 厘米见方的布
function tiled(t, w, h, cm) { const c = t.clone(); c.repeat.set(w / cm, h / cm); c.needsUpdate = true; return c; }

// 环境光偏冷、主光偏暖：影子带一点蓝紫，不是灰的
const hemi = new THREE.HemisphereLight(0xeef0ff, 0xe6d8d0, 2.15); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffeed8, 1.95);
sun.position.set(-24, 50, 28); sun.castShadow = true;
sun.shadow.mapSize.set(touch ? 1024 : 2048, touch ? 1024 : 2048);
{ const r = touch ? 30 : 36; Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 10, far: 140 }); }
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; sun.shadow.radius = 5;
scene.add(sun, sun.target);
const fill = new THREE.DirectionalLight(0xe6eeff, 0.3); fill.position.set(30, 18, -10); scene.add(fill);
const decorState = {
  flags: B.decor?.flags !== false,
  props: B.decor?.props !== false,
  mascot: B.decor?.mascot !== false,
  pageStickers: B.decor?.pageStickers !== false && (Q.get('stickers') ?? B.stickerPack) !== 'none',
};
const desk = buildDesk({ scene, name: Q.get('desk') || (C.CV === 5 ? 'study' : B.deskOverride || C.TH.desk || 'oak'), touch, W, D, sound: (o) => sfx.flap(o), renderer, showFlags: decorState.flags, showProps: decorState.props });

const rig = C.CV === 5 ? buildRig({ scene, hemi, sun, fill, desk, touch, renderer }) : null, CALM = matchMedia('(prefers-reduced-motion: reduce)').matches; // 老书房：灯光单独搭

// 书下面的接触阴影
function blobTex() {
  const c = C.cv(256, 256), g = c.getContext('2d');
  for (let i = 0; i < 26; i++) { const k = i / 26, m = 18 + k * 90; g.fillStyle = 'rgba(255,255,255,0.022)'; g.beginPath(); g.roundRect ? g.roundRect(m, m * 0.9, 256 - m * 2, 256 - m * 1.8, 60) : g.rect(m, m, 256 - 2 * m, 256 - 2 * m); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const blobMat = new THREE.MeshBasicMaterial({ map: blobTex(), color: desk.P.shadow, transparent: true, depthWrite: false });
const blobs = [0, 1].map((k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(W + 7, D + 8), blobMat.clone()); m.rotation.x = -HALF; m.position.set(k ? W / 2 : -W / 2, 0.02, 0.6); m.renderOrder = 1; scene.add(m); return m; });

const root = new THREE.Group(); scene.add(root);

// ------------------------------------------------------------------ 材质
// 草稿到上色：跨页翻开时，页面先是铅笔稿，从中间往外上色
const reveal = Array.from({ length: N + 1 }, () => ({ value: 1 })), edgeReveal = [{ value: 1 }, { value: 1 }];
function paperMat(tex, { side = THREE.FrontSide, rev = null, alphaTest = 0, nrm = null, nScale = 0.45, cloth = false, ao = false } = {}) {
  const m = new THREE.MeshLambertMaterial({ map: tex, side, alphaTest, normalMap: nrm, vertexColors: ao }); if (C.CV === 5 && alphaTest) m.alphaToCoverage = true; // 剪下来的边不起锯齿
  if (nrm) m.normalScale.set(nScale, nScale);
  if (!rev && !cloth) return m;
  m.customProgramCacheKey = () => 'paper' + (rev ? 'R' : '') + (cloth ? 'C' : '');
  m.onBeforeCompile = (sh) => {
    if (cloth) sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', `
vec3 cq = sampledDiffuseColor.rgb / max(sampledDiffuseColor.r + sampledDiffuseColor.g + sampledDiffuseColor.b, 1e-3), cc = vec3(${CLOTH.r.toFixed(4)}, ${CLOTH.g.toFixed(4)}, ${CLOTH.b.toFixed(4)}) / ${(CLOTH.r + CLOTH.g + CLOTH.b).toFixed(4)};
float clothK = 1. - smoothstep(0.035, 0.08, distance(cq, cc));
` + THREE.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;', 'mapN.xy *= normalScale * clothK;'));
    if (!rev) return;
    sh.uniforms.uReveal = rev; sh.uniforms.uTexel = { value: new THREE.Vector2(1.5 / tex.userData.w, 1.5 / tex.userData.h) };
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform float uReveal; uniform vec2 uTexel;
float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), f.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <map_fragment>', `
vec4 sampledDiffuseColor = texture2D( map, vMapUv );
if ( uReveal < 0.999 ) {
  vec3 W3 = vec3(.299, .587, .114);
  float l0 = dot(sampledDiffuseColor.rgb, W3);
  float lx = dot(texture2D(map, vMapUv + vec2(uTexel.x, 0.)).rgb, W3), ly = dot(texture2D(map, vMapUv + vec2(0., uTexel.y)).rgb, W3);
  float e = clamp((abs(l0 - lx) + abs(l0 - ly)) * 7.0, 0., 1.);
  float hatch = step(0.7, fract((vMapUv.x * 0.8 + vMapUv.y) * 160.)) * (1. - smoothstep(0.08, 0.5, l0)) * 0.5;
  vec3 sk = mix(vec3(0.92, 0.88, 0.80), vec3(0.09, 0.085, 0.08), clamp(e + hatch, 0., 1.));
  float n = vn(vMapUv * 6.) * 0.3 + vn(vMapUv * 21.) * 0.12;
  float r = length((vMapUv - vec2(0.5, 0.55)) * vec2(1., 1.3)) + n;
  sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, sk, smoothstep(uReveal * 1.7 - 0.12, uReveal * 1.7, r));
}
diffuseColor *= sampledDiffuseColor;`);
  };
  return m;
}
function texOf(img, mirror = false, sp = 99) {
  const t = new THREE.Texture(img.baked ? undefined : img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANI; t.userData.w = img.width; t.userData.h = img.height;
  if (mirror) { t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; t.offset.x = 1; }
  if (img.baked) { img.texs.push(t); img.sp = Math.min(img.sp, sp); if (img.img && img.done) { t.image = img.img; t.flipY = !bitmapOK; t.needsUpdate = true; } else TODO.add(img); }
  else { t.needsUpdate = true; GPU_Q.add({ t, sp }); const r = C.REDO.get(img); if (r) (r.tex ||= []).push({ t, sp }); }
  return t;
}
// 书壳：粉色布面裱在硬纸板上。板子外侧两个角是圆角，边上有一圈小倒角
const CLOTH = new THREE.Color(C.TH.cover.cloth), clothMat = new THREE.MeshLambertMaterial({ color: CLOTH.clone().multiplyScalar(0.82), normalMap: tiled(WEAVE, 1, 1, WEAVE_CM) });
clothMat.normalScale.set(0.9, 0.9);
const BOARD_R = C.CV >= 4 ? 0.4 : 0.9, BOARD_BV = 0.07;
function boardShape(x0, x1, d, r) { // x 从书脊 x0 到外缘 x1；外缘两个角是圆角
  const s = new THREE.Shape(); s.moveTo(x0, -d / 2); s.lineTo(x1 - r, -d / 2); s.absarc(x1 - r, -d / 2 + r, r, -HALF, 0, false);
  s.lineTo(x1, d / 2 - r); s.absarc(x1 - r, d / 2 - r, r, 0, HALF, false); s.lineTo(x0, d / 2); s.closePath(); return s;
}
function boardGeometry(w, d, t) {
  const bv = BOARD_BV, g = new THREE.ExtrudeGeometry(boardShape(0, w, d, BOARD_R), { depth: t - bv * 2, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelOffset: -bv, bevelSegments: 3, curveSegments: 12 });
  g.rotateX(-HALF); g.translate(0, -t / 2 + bv, 0); return g; // 挤出方向朝上；形状里的 y 对应 -z
}
// 封面、封底上印着图的那一面，形状和板子顶面一样（让开倒角）。down：朝下的那一面
function boardFace(w, d, y, down) {
  const bv = BOARD_BV, g = new THREE.ShapeGeometry(boardShape(bv, w - bv, d - bv * 2, BOARD_R - bv), 12), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), sz = p.getY(i); uv.setXY(i, down ? 1 - x / w : x / w, down ? (d / 2 - sz) / d : (sz + d / 2) / d); }
  g.rotateX(down ? HALF : -HALF); g.translate(0, y, 0); return g;
}
// 封面上真的一层层纸：和封面同一张画，按形状切开、垫高。剪纸那版每层都是整张纸挖一个洞
function buildRelief() {
  const L = leaves[0], face = L.meshes[1].material, k = CW / C.COVER_PX[0], X = (x) => x * k, Z = (y) => CD / 2 - y * k; let topY = L.t / 2;
  for (const [kind, data, up, d, edge] of relief(C.CV)) {
    let sh; if (kind === 'hole') { sh = boardShape(0, CW, CD, BOARD_R); const h = new THREE.Path(); data.forEach(([x, y], i) => h[i ? 'lineTo' : 'moveTo'](X(x), Z(y))); h.closePath(); sh.holes.push(h); }
    else if (kind === 'oval') { sh = new THREE.Shape(); sh.absellipse(X(data[0]), Z(data[1]), data[2] * k, data[3] * k, 0, PI * 2); } else { sh = new THREE.Shape(); const z1 = Z(data), z0 = -CD / 2 - 0.03; sh.moveTo(-0.02, z0); sh.lineTo(CW + 0.03, z0); sh.lineTo(CW + 0.03, z1); sh.lineTo(-0.02, z1); sh.closePath(); }
    const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 48 }), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, clamp(p.getX(i) / CW, 0, 1), clamp((p.getY(i) + CD / 2) / CD, 0, 1));
    g.rotateX(-HALF); g.translate(0, L.t / 2 + 0.006 + up, 0); const m = new THREE.Mesh(g, [face, new THREE.MeshLambertMaterial({ color: edge })]); m.castShadow = m.receiveShadow = true; L.group.add(m); topY = Math.max(topY, L.t / 2 + up + d);
  }
}
// 皮：有一层柔和的光泽，颗粒照得出来。铜：照得出天和地。只用在封面、书脊、书角上，别的还是便宜的材料
const leather = (o, rough = 0.52) => C.CV === 5 ? new THREE.MeshStandardMaterial({ ...o, roughness: rough, metalness: 0, envMapIntensity: 0.24 }) : new THREE.MeshLambertMaterial(o);
// 旧书的书脊：背是圆的，五道棱鼓出来；四个书角包铜
const SHEET = 0.16; let moonGlow = null;
function buildTome() {
  const [art, mask] = PRE.spine && PRE.smask ? [PRE.spine, PRE.smask] : spineArt(), NA = 28, NZ = 240, P = [], U = [], I = [], z0 = -CD / 2 + 0.02, zl = CD - 0.04; for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NA; i++) {
    const v = j / NZ, u = i / NA, s = 2 * u - 1, arch = Math.pow(1 - Math.abs(s) ** 2.6, 0.62); let b = 0; for (const c of BANDS) { const d = Math.abs(v - c) * zl / 0.34; if (d < 1) b = Math.max(b, Math.pow(1 - d * d, 0.6)); } const e = Math.min(v, 1 - v) * zl, cap = Math.sqrt(clamp(e / 0.22, 0, 1));
    P.push(-(0.1 + 0.82 * arch * (0.86 + 0.14 * cap) + 0.24 * b * Math.min(1, arch * 1.6)), 0.5 * s, z0 + v * zl); U.push(v, u); if (i < NA && j < NZ) { const a = j * (NA + 1) + i; I.push(a, a + NA + 1, a + 1, a + 1, a + NA + 1, a + NA + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  const mat = leather({ map: texOf(art, false, 0), side: THREE.DoubleSide }), mk = texOf(mask, false, 0); mk.colorSpace = THREE.NoColorSpace; applyFoil(mat, mk, { tint: '#f0b942', cells: [96, 16], facet: 0.015, wear: 0.05, ink: 0 }); spine.geometry.dispose(); spine.geometry = g; spine.material = mat; spine.receiveShadow = true;
  // 上下两头封住
  const cap = new THREE.Shape(); for (let i = 0; i <= NA; i++) { const s = 2 * i / NA - 1; cap[i ? 'lineTo' : 'moveTo'](-(0.1 + 0.7 * Math.pow(1 - Math.abs(s) ** 2.6, 0.62)), 0.5 * s); } cap.closePath(); const cg = new THREE.ShapeGeometry(cap), cm = new THREE.MeshLambertMaterial({ color: '#1a231c', side: THREE.DoubleSide }); for (const z of [z0, z0 + zl]) { const m = new THREE.Mesh(cg, cm); m.position.z = z; spine.add(m); }
  const bt = texOf(PRE.brass || brassArt(), false, 0), bm = C.CV === 5 ? new THREE.MeshStandardMaterial({ map: bt, color: '#fff0cf', metalness: 0.72, roughness: 0.36, envMapIntensity: 1.5 }) : new THREE.MeshLambertMaterial({ map: bt }), pts = cornerPts(), o = 0.05;
  for (const L of [leaves[0], leaves[N - 1]]) for (const sz of [1, -1]) {
    const sh = new THREE.Shape(), Q = pts.map(([x, y]) => [CW + o - x * CORNER, sz * (CD / 2 + o - y * CORNER)]), r = 0.3; Q.splice(0, 1, [CW + o - r, sz * (CD / 2 + o)], [CW + o - r * 0.3, sz * (CD / 2 + o - r * 0.3)], [CW + o, sz * (CD / 2 + o - r)]); const [a, b, c] = Q.splice(0, 3); const S2 = [c, b, a, ...Q]; if (sz > 0) S2.reverse(); S2.forEach(([x, y], i) => sh[i ? 'lineTo' : 'moveTo'](x, y)); sh.closePath();
    const lift = C.CV === 5 && L.i === 0 ? SHEET : 0, h = L.t + 0.1 + lift, eg = new THREE.ExtrudeGeometry(sh, { depth: h - 0.06, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelOffset: -0.03, bevelSegments: 2, curveSegments: 4 }), p = eg.attributes.position, uv = eg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, clamp((CW + o - p.getX(i)) / CORNER, 0.01, 0.99), 1 - clamp((CD / 2 + o - sz * p.getY(i)) / CORNER, 0.01, 0.99));
    eg.rotateX(-HALF); eg.translate(0, -h / 2 + 0.03 + lift / 2, 0); const m = new THREE.Mesh(eg, bm); m.castShadow = m.receiveShadow = true; L.group.add(m);
  }
  pileMat.color.set('#f2e2c2');
  if (C.CV === 5) { // 封面上再盖一层开了拱窗的皮，画在窗底下，有真的深度
    { const o = leaves[0].meshes[1], m0 = o.material, m = leather({ map: m0.map, normalMap: m0.normalMap }); m.normalScale.set(0.55, 0.55); m.color.setRGB(1.30, 1.32, 1.24); const u = m0.userData.foil; applyFoil(m, u.uFoilMask.value, { cells: [96, 131], facet: 0.015, wear: 0.03, ink: 0, tint: '#f0b942' }); o.material = m; m0.dispose(); }
    clothMat.color.multiplyScalar(1.15);
    { const c = C.cv(128, 128), q = c.getContext('2d'), v = q.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [p, a] of [[0, 0.62], [0.3, 0.42], [0.6, 0.13], [1, 0]]) v.addColorStop(p, `rgba(255,196,120,${a})`); q.fillStyle = v; q.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const P = arch(), xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), k = CW / C.COVER_PX[0], cx = (Math.min(...xs) + Math.max(...xs)) / 2 * k, cy = CD / 2 - (Math.min(...ys) + (Math.max(...ys) - Math.min(...ys)) * 0.36) * k, r = 17;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(r, r).rotateX(-HALF), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.17 })); m.position.set(cx, leaves[0].t / 2 + SHEET + 0.03, -cy); m.renderOrder = 3; leaves[0].group.add(m); moonGlow = m; } // 月亮自己有一点光，散到拱窗边上
    const L = leaves[0], k = CW / C.COVER_PX[0], sh = boardShape(0.02, CW, CD, BOARD_R), hole = new THREE.Path(); arch().forEach(([x, y], i) => hole[i ? 'lineTo' : 'moveTo'](x * k, CD / 2 - y * k)); hole.closePath(); sh.holes.push(hole);
    const eg = new THREE.ExtrudeGeometry(sh, { depth: SHEET, bevelEnabled: false, curveSegments: 16 }), p = eg.attributes.position, uv = eg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, clamp(p.getX(i) / CW, 0, 1), clamp((p.getY(i) + CD / 2) / CD, 0, 1)); eg.rotateX(-HALF); eg.translate(0, L.t / 2 + 0.004, 0);
    const o = new THREE.Mesh(eg, [L.meshes[1].material, new THREE.MeshLambertMaterial({ color: '#2a2417' })]); o.castShadow = o.receiveShadow = true; L.group.add(o);
  }
}
const spreadOfFace = (f) => (f & 1 ? (f >> 1) + 1 : f >> 1);

// ------------------------------------------------------------------ 纸
// 内页的网格和 sheet.js 里的质点一一对应。正面、背面各退开半个纸厚，再围一圈纸边。单张很薄，书厚靠的是每页夹着的东西
const SEG = NU, NZ = NV, NV1 = SEG + 1, NVERT = NV1 * (NZ + 1), TH = C.CV === 5 ? 0.045 : 0.07, TH2 = TH / 2, SPHERE = new THREE.Sphere(new THREE.Vector3(0, 8, 0), 42);
const GRID = (() => {
  const uv = new Float32Array(NVERT * 2), col = new Float32Array(NVERT * 3), idx = [], rim = [];
  for (let k = 0; k <= NZ; k++) for (let j = 0; j <= SEG; j++) {
    const q = k * NV1 + j, x = j / SEG * W, ao = 1 - 0.3 * Math.pow(1 - clamp(x / 2.6, 0, 1), 2); // 书脊沟里暗一点
    uv.set([j / SEG, 1 - k / NZ], q * 2); col.set([ao, ao * (0.985 + 0.015 * ao), ao * (0.97 + 0.03 * ao)], q * 3);
    if (k < NZ && j < SEG) { const a = q, b = a + 1, c = a + NV1, d = c + 1; idx.push(a, c, b, b, c, d); }
  }
  for (let j = 0; j <= SEG; j++) rim.push([j, 0, -1]); for (let k = 0; k <= NZ; k++) rim.push([k * NV1 + SEG, 1, 0]); for (let j = SEG; j >= 0; j--) rim.push([NZ * NV1 + j, 0, 1]);
  const ri = []; for (let i = 0; i < rim.length - 1; i++) { if (rim[i][0] === rim[i + 1][0]) continue; const a = i * 2; ri.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  return { uv: new THREE.BufferAttribute(uv, 2), color: new THREE.BufferAttribute(col, 3), index: new THREE.BufferAttribute(new Uint16Array(idx), 1), rim, rimIndex: new THREE.BufferAttribute(new Uint16Array(ri), 1), rimUV: new THREE.BufferAttribute(new Float32Array(rim.flatMap((_, i) => [i / 6, 1, i / 6, 0])), 2) };
})();
// 纸边：厚卡纸的断面，上下两层面纸亮一点，中间的纸芯暗一点，带细细的纤维
const plyTex = (() => { const t = new THREE.CanvasTexture(S.plyEdge()); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MAXANI; return t; })();
const leafEdgeMat = new THREE.MeshLambertMaterial({ map: plyTex, emissive: 0x3a332a, emissiveMap: plyTex, side: THREE.DoubleSide });
class Leaf {
  constructor(i) {
    this.i = i; this.cover = i === 0 || i === N - 1; this.t = this.cover ? C.BOOK.tCover : TH;
    this.width = this.cover ? CW : W; this.depth = this.cover ? CD : D;
    this.tb = 0; this.va = 0; this.wb = 0; this.goal = 0; this.drag = null; this.hand = null; this.side = 0; this.py = 0; this.moving = false; this.landT = 0; this.air = false;
    this.pkT = 0; this.pz = 1; // 掀页角：pkT 掀多少，pz 哪个角
    this.group = new THREE.Group(); root.add(this.group); this.meshes = [];
    const fIdx = 2 * i, bIdx = 2 * i + 1;
    const fRev = fIdx === 0 ? null : reveal[spreadOfFace(fIdx)], bRev = bIdx === 2 * N - 1 ? null : reveal[spreadOfFace(bIdx)];
    if (this.cover) {
      const box = new THREE.Mesh(boardGeometry(CW, CD, this.t), clothMat); box.castShadow = box.receiveShadow = true;
      const fg = boardFace(CW, CD, this.t / 2 + 0.003, false), bg = boardFace(CW, CD, -this.t / 2 - 0.003, true);
      // 封底里面那一面从纸缝里一直看得见，所以和封面一起最先载入。
      // 封面、封底朝外的一面是布，起布纹；朝里的一面是衬纸，起纸纹
      const surf = (outside) => (outside ? { nrm: tiled(WEAVE, CW, CD, WEAVE_CM), nScale: 0.9, cloth: true } : { nrm: tiled(FIBRE, CW, CD, FIBRE_CM) });
      const fm = new THREE.Mesh(fg, paperMat(texOf(C.faceArt(fIdx, IMG), false, 0), { rev: fRev && edgeReveal[1], ...(C.CV && C.CV !== 3 && fIdx === 0 ? surf(false) : surf(fIdx === 0)) }));
      const bm = new THREE.Mesh(bg, paperMat(texOf(C.faceArt(bIdx, IMG), false, spreadOfFace(bIdx)), { rev: bRev && edgeReveal[0], ...surf(bIdx === 2 * N - 1) }));
      if (fIdx === 0) { const mt = texOf(C.coverMask(IMG), false, 0); mt.colorSpace = THREE.NoColorSpace; applyFoil(fm.material, mt, { tint: C.CV >= 4 ? '#f0b942' : /^#/.test(C.TH.cover.foil) ? C.TH.cover.foil : '#f0b942', cells: [96, 131], facet: C.CV ? 0.015 : 0.12, wear: C.CV >= 4 ? 0.03 : C.CV ? 0.12 : 0.34, ink: 0 }); } // 烫金：布的凹陷里没压实，留一点颗粒
      fm.receiveShadow = bm.receiveShadow = true;
      this.group.add(box, fm, bm); this.meshes.push(box, fm, bm);
    } else {
      if (C.CV === 5 && (i === 2 || i === 5)) this.twin = new Sheet(W, D); // 书里一共八张纸：六张有内容，这两张底下各衬一张白的，翻的时候一起走
      this.th = TH + (this.twin ? TH + TWIN : 0);
      const S = this.sheet = new Sheet(W, D), dyn = (a) => new THREE.BufferAttribute(a, 3).setUsage(THREE.DynamicDrawUsage);
      const nrm = dyn(S.N), make = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', dyn(new Float32Array(NVERT * 3))); g.setAttribute('normal', nrm); g.setAttribute('uv', GRID.uv); g.setAttribute('color', GRID.color); g.setIndex(GRID.index); g.boundingSphere = SPHERE; return g; };
      this.gf = make(); this.gb = make(); this.ge = new THREE.BufferGeometry(); const n = GRID.rim.length * 2;
      this.ge.setAttribute('position', dyn(new Float32Array(n * 3))); this.ge.setAttribute('normal', dyn(new Float32Array(n * 3))); this.ge.setAttribute('uv', GRID.rimUV); this.ge.setIndex(GRID.rimIndex); this.ge.boundingSphere = SPHERE;
      const fm = new THREE.Mesh(this.gf, paperMat(texOf(C.faceArt(fIdx, IMG), false, spreadOfFace(fIdx)), { rev: fRev, nrm: tiled(FIBRE, W, D, FIBRE_CM), nScale: 0.6, ao: true }));
      const bm = new THREE.Mesh(this.gb, paperMat(texOf(C.faceArt(bIdx, IMG), true, spreadOfFace(bIdx)), { rev: bRev, side: THREE.BackSide, nrm: tiled(FIBRE, W, D, FIBRE_CM), nScale: 0.6, ao: true }));
      const em = new THREE.Mesh(this.ge, leafEdgeMat);
      fm.castShadow = bm.castShadow = true; fm.receiveShadow = bm.receiveShadow = em.receiveShadow = true; for (const m of [fm, bm, em]) m.frustumCulled = false;
      this.group.add(fm, bm, em); this.meshes.push(fm, bm);
    }
    this.meshes.forEach((m) => { m.userData.leaf = this; });
  }
  // 纸上离书脊 s 厘米、第 zr 行（-1 上边，+1 下边）：位置和切线角
  at(s, zr = 0) {
    if (this.cover) return { x: Math.cos(this.va) * s, y: this.py + Math.sin(this.va) * s, z: zr * this.depth / 2, a: this.va };
    this.sheet.point(s, zr, _at); return { x: _at.x, y: _at.y, z: _at.z, a: this.sheet.tangent(s, zr) };
  }
  update(dt) {
    if (this.cover) { this.group.position.y = this.py; this.group.rotation.z = this.va; this.dirty = this.va !== this.last || this.py !== this.lastY; this.last = this.va; this.lastY = this.py; return; }
    const S = this.sheet; this.dirty = true;
    if (!S.awake) {
      const left = this.side > 0.5, p = left ? S.L : S.R;
      if (S.settle) { if (S.lay(left, 1 - Math.exp(-dt * 16)) < 0.01) { S.settle = 0; this.key = null; } }
      else { const k = this.key; if (k && k[0] === left && Math.abs(k[1] - p.F) < 2e-4 && Math.abs(k[2] - p.g) < 2e-4 && Math.abs(k[3] - p.b) < 2e-4) { this.dirty = false; return; } this.key = [left, p.F, p.g, p.b]; S.lay(left); }
    } else this.key = null;
    S.normals();
    const X = S.X, Nn = S.N, f = this.gf.attributes.position.array, b = this.gb.attributes.position.array;
    for (let q = 0; q < NVERT * 3; q++) { const o = Nn[q] * TH2; f[q] = X[q] + o; b[q] = X[q] - o; }
    const ep = this.ge.attributes.position.array, en = this.ge.attributes.normal.array;
    GRID.rim.forEach(([v, side, nz], i) => {
      const q = v * 3, o = i * 6; let nx = 0, ny = 0; if (side) { nx = X[q] - X[q - 3]; ny = X[q + 1] - X[q - 2]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; }
      for (let c = 0; c < 3; c++) { ep[o + c] = f[q + c]; ep[o + 3 + c] = b[q + c]; } en[o] = en[o + 3] = nx; en[o + 1] = en[o + 4] = ny; en[o + 2] = en[o + 5] = nz;
    });
    for (const g of [this.gf, this.gb, this.ge]) g.attributes.position.needsUpdate = true; this.gf.attributes.normal.needsUpdate = this.ge.attributes.normal.needsUpdate = true;
  }
}
const _at = new THREE.Vector3();

// ------------------------------------------------------------------ 书
const leaves = [];
const spine = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1, CD), clothMat); spine.castShadow = true; root.add(spine);
// 书里有几张纸就画几张，不拿假纸凑厚度。每道缝多宽，看两边的页夹了什么：照片、票根、布片把书口撑开；翻开以后没有硬壳压着，但纸自己会塌下去一些
const GAP = C.CV === 5 ? 0.30 : 0.66, SAG = 0.5, TWIN = C.CV === 5 ? 0.13 : 0; let press = 1, openK = 0; const LEVEL = 0.95; // LEVEL：翻开时每边的纸有多高
const gaps = new Float32Array(N + 1); let gapKey = -1;
function measureGaps() {
  const key = pieces.length * 1000 + stuck.length; if (key === gapKey) return; gapKey = key;
  for (let s = 1; s < N; s++) { let g = GAP + 0.09 * Math.sin(s * 2.3); for (const p of pieces) if (p.spread === s) g += p.spec.phone ? 0.05 : 0.006; for (const o of stuck) if (spreadOfFace(o.face) === s) g += o.tape ? 0.01 : 0.04; gaps[s] = C.CV === 5 ? clamp(g, 0.22, 0.42) : clamp(g, 0.5, 0.85); }
  for (const L of leaves) if (L.sheet) { L.sheet.seed = L.i; L.key = null; }
}
// 压在下面的那摞纸：一张一张分开画，有各自的厚度和纸边，中间留着缝。缝里照不到光，越往里越暗
const PILE_S = [0, 4, 8, 12, 15.5, 17.4, 18.3, 18.8, W], PILE_Z = [-D / 2, -12.8, -12.3, -6.5, 0, 6.5, 12.3, 12.8, D / 2], PC = PILE_S.length, PR = PILE_Z.length;
const PILE_RIM = [...PILE_S.map((_, i) => [i, 0, 0, -1]), ...PILE_Z.map((_, j) => [PC - 1, j, 1, 0]), ...PILE_S.map((_, i) => [PC - 1 - i, PR - 1, 0, 1])], PILE_V = PC * PR + PILE_RIM.length * 2;
const pileMat = new THREE.MeshLambertMaterial({ map: plyTex, vertexColors: true, side: THREE.DoubleSide });
// 纸边朝着读者，正好背着光，补一点亮，厚度才看得清；缝里不补
pileMat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.2 * smoothstep(0.66, 0.8, vColor.r);'); };
const piles = [1, -1].map((sg) => {
  const n = PILE_V * N, g = new THREE.BufferGeometry(), idx = [], col = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  for (let l = 0; l < N; l++) {
    const o = l * PILE_V, r = o + PC * PR;
    for (let j = 0; j < PR; j++) for (let i = 0; i < PC; i++) { const v = o + j * PC + i, d = Math.min(W - PILE_S[i], D / 2 - Math.abs(PILE_Z[j])), c = C.CV === 5 ? 0.16 + 0.5 * Math.exp(-d / 0.16) : 0.3 + 0.62 * Math.exp(-d / 0.9); col.set([c, c * 0.97, c * 0.93], v * 3); uv.set([PILE_S[i] / 6, 0.9], v * 2); if (i < PC - 1 && j < PR - 1) idx.push(v, v + PC, v + 1, v + 1, v + PC, v + PC + 1); }
    PILE_RIM.forEach((_, i) => { const v = r + i * 2; col.set([1, 1, 1, 0.8, 0.77, 0.72], v * 3); uv.set([i / 3, 1, i / 3, 0], v * 2); if (i < PILE_RIM.length - 1) idx.push(v, v + 1, v + 2, v + 2, v + 1, v + 3); });
  }
  for (const k of ['position', 'normal']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.boundingSphere = SPHERE;
  const m = new THREE.Mesh(g, pileMat); m.castShadow = true; m.frustumCulled = false; root.add(m); return { m, g, sg, key: [], per: idx.length / N };
});
function setPile(b, list) {
  const left = b.sg < 0, key = list.flatMap((L) => { const p = left ? L.sheet.L : L.sheet.R; return [L.i, p.F, p.b, p.g]; });
  b.m.visible = list.length > 0; if (key.length === b.key.length && key.every((v, i) => Math.abs(v - b.key[i]) < 2e-4)) return; b.key = key;
  const P = b.g.attributes.position.array, Nn = b.g.attributes.normal.array;
  list.forEach((L, l) => {
    const S = L.sheet, q = S.rest(left), o = l * PILE_V, r = o + PC * PR, a = S.up[left ? 1 : 0];
    for (let i = 0; i < PC; i++) {
      const f = PILE_S[i] / W * NU, i0 = Math.min(NU - 1, f | 0), u = f - i0, x = lerp(q[2 * i0], q[2 * i0 + 2], u), y = lerp(q[2 * i0 + 1], q[2 * i0 + 3], u) + TH2;
      for (let j = 0; j < PR; j++) { const v = (o + j * PC + i) * 3; P[v] = x; P[v + 1] = y + curlUp(PILE_S[i] / W, PILE_Z[j] / D + 0.5, a, L.i); P[v + 2] = PILE_Z[j]; Nn[v] = 0; Nn[v + 1] = 1; Nn[v + 2] = 0; }
    }
    PILE_RIM.forEach(([i, j, nx, nz], n) => { const s = (o + j * PC + i) * 3, v = (r + n * 2) * 3; for (const [d, dy] of [[0, 0], [3, TH]]) { P[v + d] = P[s]; P[v + d + 1] = P[s + 1] - dy; P[v + d + 2] = P[s + 2]; Nn[v + d] = nx * b.sg; Nn[v + d + 1] = 0; Nn[v + d + 2] = nz; } });
  });
  b.g.setDrawRange(0, list.length * b.per); b.g.attributes.position.needsUpdate = b.g.attributes.normal.needsUpdate = true;
}

// ------------------------------------------------------------------ 立体件
const pieces = [], _ft = new THREE.Vector3();
const strutMat = new THREE.MeshLambertMaterial({ color: 0xf6f1e6, side: THREE.DoubleSide });
// 卡纸的厚度：正面和背面之间，沿剪下来的外轮廓围一圈侧边。颜色是卡纸芯，比正面暗
const CARD_T = 0.07, edgeMat = new THREE.MeshLambertMaterial({ color: 0xd2c4ab, side: THREE.DoubleSide });
function cardEdge(img, w, h, pad, T = CARD_T) {
  const pos = [], nrm = [];
  for (const loop of S.outlines(img, 160)) {
    const P = loop.map(([u, v]) => [(u - 0.5) * w, (1 - v) * h - pad]), n = P.length;
    let a2 = 0; for (let i = 0; i < n; i++) { const [x0, y0] = P[i], [x1, y1] = P[(i + 1) % n]; a2 += x0 * y1 - x1 * y0; }
    const sg = a2 > 0 ? 1 : -1;
    const en = P.map((p, i) => { const q = P[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [sg * dy / l, -sg * dx / l]; });
    const vn = P.map((_, i) => { const a = en[(i - 1 + n) % n], b = en[i], x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; });
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, a = P[i], b = P[j], na = vn[i], nb = vn[j];
      pos.push(a[0], a[1], 0, b[0], b[1], 0, b[0], b[1], -T, a[0], a[1], 0, b[0], b[1], -T, a[0], a[1], -T);
      nrm.push(na[0], na[1], 0, nb[0], nb[1], 0, nb[0], nb[1], 0, na[0], na[1], 0, nb[0], nb[1], 0, na[0], na[1], 0);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  const m = new THREE.Mesh(g, edgeMat); m.castShadow = m.receiveShadow = true; return m;
}
class Piece {
  constructor(spec) {
    Object.assign(this, { spec, leaf: leaves[spec.face >> 1], back: spec.face & 1, spread: spreadOfFace(spec.face), u: 0, v: 0, trig: !spec.trigger, popped: false, wob: 0, wobv: 0, gone: false, goneUntil: 0 });
    this.group = new THREE.Group(); this.hinge = new THREE.Group(); this.group.add(this.hinge); root.add(this.group);
    const geo = new THREE.PlaneGeometry(spec.wcm, spec.hcm).translate(0, spec.hcm / 2 - spec.padcm, 0);
    const sp = this.spread, ft = texOf(spec.front, false, sp); this.texA = ft; if (spec.alt) this.texB = texOf(spec.alt, false, sp); if (spec.poses) this.poseTex = Object.fromEntries(Object.entries(spec.poses).map(([k, a]) => [k, texOf(a, false, sp)])); const bt = texOf(spec.back, false, sp);
    const fib = tiled(FIBRE, spec.wcm, spec.hcm, FIBRE_CM);
    this.front = new THREE.Mesh(geo, paperMat(ft, { rev: reveal[this.spread], alphaTest: 0.5, nrm: fib, nScale: 0.35 }));
    this.backM = new THREE.Mesh(geo, paperMat(bt, { side: THREE.BackSide, alphaTest: 0.5, nrm: fib, nScale: 0.35 })); this.backM.position.z = -CARD_T;
    this.edge = cardEdge(spec.front, spec.wcm, spec.hcm, spec.padcm); this.hinge.add(this.edge);
    this.front.castShadow = this.backM.castShadow = true; this.front.receiveShadow = this.backM.receiveShadow = true;
    this.hinge.add(this.front, this.backM); this.front.userData.piece = this.backM.userData.piece = this;
    this.mask = alphaMask(spec.front);
    this.hC = spec.hcm - spec.padcm * 2; // 内容高度
    this.struts = (spec.struts || []).map((xs) => {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(18), 3)); g.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5]);
      const m = new THREE.Mesh(g, strutMat); m.castShadow = true; this.group.add(m); return { xs, m };
    });
    if (spec.phone) buildPhone(this);
  }
  // 纸翻起来是弯的，剪下来的卡片是平的：按卡片盖住的那一片，量出纸最多拱起多少，就垫高多少，两样东西不会互相穿过去
  clear(c) {
    const L = this.leaf, S = this.spec, x = this.back ? L.width - S.x : S.x, hw = S.wcm / 2 - S.padcm, s0 = clamp(x - hw, 0.4, L.width), s1 = clamp(x + hw, 0.4, L.width), D2 = L.depth / 2, z = S.z - D2, sg = this.back ? -1 : 1;
    const a = L.at(s0, clamp(z / D2, -1, 1)), b = L.at(s1, clamp(z / D2, -1, 1)); c.a = Math.atan2(b.y - a.y, b.x - a.x); if (Math.abs(c.a - a.a) > PI) c.a += c.a < a.a ? PI * 2 : -PI * 2;
    const flat = 1 - Math.min(1, Math.max(0, this.u)), back = this.hC * Math.max(0.12, Math.sin(flat * HALF)), nx = -Math.sin(c.a) * sg, ny = Math.cos(c.a) * sg; let m = 0;
    const M = L.sheet.awake ? 14 : 6; for (let k = 0; k <= 3; k++) { const zr = clamp((z - back * k / 3) / D2, -1, 1); for (let i = 0; i <= M; i++) { const p = L.at(s0 + (s1 - s0) * i / M, zr); m = Math.max(m, (p.x - c.x) * nx + (p.y - c.y) * ny); } }
    return Math.max(0, m - 0.01) + (L.sheet.awake ? 0.14 : 0);
  }
  // 卡片最低的地方在哪：白边、左右摇的时候的角、手机的厚度，都不能低过纸面
  sole() {
    if (!this.feet) { const ph = this.spec.phone, F = []; if (ph) { const w = this.spec.wcm / 2, l = this.spec.hcm; for (const x of [-w, w]) for (const y of [0, l]) for (const z of [0, -ph.T]) F.push([x, y, z, 0], [x, y - l, z, 1]); } else { const p = this.edge.geometry.attributes.position, y0 = []; let lo = 1e9, hi = -1e9; for (let i = 0; i < p.count; i++) { lo = Math.min(lo, p.getY(i)); hi = Math.max(hi, p.getY(i)); } let a = 1e9, b = -1e9; for (let i = 0; i < p.count; i++) if (p.getY(i) < lo + 0.35) { a = Math.min(a, p.getX(i)); b = Math.max(b, p.getX(i)); } for (const z of [0, -CARD_T]) F.push([a, lo, z, 0], [b, lo, z, 0], [0, hi, z, 0]); } this.feet = F; }
    const h = this.hinge.rotation; let m = 0; for (const [x, y, z, k] of this.feet) { _ft.set(x, y, z); if (k) { _ft.applyEuler(this.apex.rotation); _ft.add(this.apex.position); } _ft.applyEuler(h); m = Math.min(m, _ft.y); } return -m;
  }
  place() {
    const L = this.leaf, c = L.at(this.back ? L.width - this.spec.x : this.spec.x, (this.spec.z - L.depth / 2) / (L.depth / 2)), off = (this.back ? -1 : 1) * ((L.cover ? L.t / 2 : TH2) + 0.004 + (C.CV === 5 && !L.cover ? this.clear(c) : 0));
    this.group.position.set(c.x - Math.sin(c.a) * off, c.y + Math.cos(c.a) * off, c.z);
    this.group.rotation.set(0, 0, c.a + (this.back ? PI : 0)); if (this.spec.yaw) this.group.rotateY(this.spec.yaw); // 侧过来一点，看得到帐篷的侧面
    const ph = this.spec.phone, al = ph ? -HALF * (1 - Math.min(this.u, 1.06)) - ph.lean * this.open : -HALF * (1 - Math.min(this.u, 1.12)) - LEAN() * Math.min(this.u, 1); this.hinge.rotation.x = al; this.hinge.position.y = 0.006;
    if (ph) this.apex.rotation.x = 2 * ph.lean * Math.max(0, this.open); // 两只脚都踩在页上：前片往后倒多少，后片就张开两倍
    const sw = this.spec.sway || 0; this.hinge.rotation.z = this.wob + (sw && ambK ? Math.sin(tNow * 1.4 * sw + this.spec.x) * 0.045 * sw * ambK : 0);
    if (C.CV === 5) this.hinge.position.y = 0.006 + this.sole();
    const show = this.u > 0.4;
    for (const st of this.struts) {
      st.m.visible = show; if (!show || st.al === al) continue; st.al = al; // 支架的形状只跟立起的角度有关，角度没变就不用重算
      const hs = this.hC * 0.42, d = this.hC * 0.5, Ls = Math.hypot(hs, d);
      const p1 = [hs * Math.cos(al) + 0.03 * Math.sin(al), hs * Math.sin(al) - 0.03 * Math.cos(al)]; // (y, z)
      const p2 = [0.01, -d];
      const dy = p2[0] - p1[0], dz = p2[1] - p1[1], cl = Math.hypot(dy, dz); let m = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
      if (cl < Ls) { const k = Math.sqrt((Ls / 2) ** 2 - (cl / 2) ** 2), ny = dz / cl, nz = -dy / cl; m = [m[0] - Math.abs(ny) * k, m[1] + nz * k * Math.sign(-ny || 1)]; m[0] = Math.max(0.01, m[0]); }
      const pa = st.m.geometry.attributes.position.array, w = 0.45;
      [[p1[0], p1[1]], m, [p2[0], p2[1]]].forEach(([yy, zz], i) => { pa.set([st.xs - w, yy, zz, st.xs + w, yy, zz], i * 6); });
      st.m.geometry.attributes.position.needsUpdate = true; st.m.geometry.computeVertexNormals(); st.m.geometry.computeBoundingSphere();
    }
  }
}
// 折叠屏手机：前后两片有厚度的机身，顶上一根转轴。前片正面是屏幕（this.front），后片绕转轴张开
function phoneSlab(W, L, T, r) {
  const s = new THREE.Shape(), x0 = -W / 2, x1 = W / 2;
  s.moveTo(x0 + r, 0); s.lineTo(x1 - r, 0); s.quadraticCurveTo(x1, 0, x1, r); s.lineTo(x1, L - r); s.quadraticCurveTo(x1, L, x1 - r, L);
  s.lineTo(x0 + r, L); s.quadraticCurveTo(x0, L, x0, L - r); s.lineTo(x0, r); s.quadraticCurveTo(x0, 0, x0 + r, 0);
  const b = T * 0.24, g = new THREE.ExtrudeGeometry(s, { depth: T - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 10 });
  return g.translate(0, 0, -T + b); // 厚度朝后：z 从 -T 到 0
}
const PHONE_MAT = {};
function buildPhone(p) {
  const S = p.spec, ph = S.phone, W = S.wcm, L = S.hcm, T = ph.T, r = L * 0.13;
  PHONE_MAT.side ??= new THREE.MeshPhongMaterial({ color: 0xc4c3bd, specular: 0xffffff, shininess: 90 }); // 银色边框
  PHONE_MAT.back ??= new THREE.MeshPhongMaterial({ color: 0x1c1c1f, specular: 0x555555, shininess: 50 }); // 背面、内侧
  p.edge.visible = false; p.backM.visible = false;
  const m = paperMat(p.texA, { rev: reveal[p.spread], alphaTest: 0.5 }); m.emissive.set(0xffffff); m.emissiveMap = p.texA; m.emissiveIntensity = 0;
  p.front.material = m; p.front.position.z = 0.008; p.front.receiveShadow = false;
  const slab = phoneSlab(W, L, T, r), mk = (geo) => { const o = new THREE.Mesh(geo, [PHONE_MAT.back, PHONE_MAT.side]); o.castShadow = o.receiveShadow = true; return o; };
  p.hinge.add(mk(slab));
  p.apex = new THREE.Group(); p.apex.position.set(0, L, -T); p.hinge.add(p.apex);
  const back = mk(slab); back.position.y = -L; p.apex.add(back);
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(T * 0.95, T * 0.95, W - r * 1.6, 20), PHONE_MAT.side); spine.rotation.z = HALF; spine.castShadow = true; p.apex.add(spine);
  if (ph.dot) { // 亮屏后从圈出来那天往外扩的波纹
    const R = ph.dot.r * W; p.ring = new THREE.Mesh(new THREE.RingGeometry(R * 0.82, R * 1.08, 40), new THREE.MeshBasicMaterial({ color: 0xe8231b, transparent: true, opacity: 0, depthWrite: false }));
    p.ring.position.set((ph.dot.u - 0.5) * W, (1 - ph.dot.v) * L, 0.02); p.hinge.add(p.ring);
  }
  Object.assign(p, { open: 0, openV: 0, openAt: 0, litAt: 0, lit: false, flashAt: -9 });
}
function alphaMask(img) {
  if (img.baked && !img.mask) return new Uint8Array(4096).fill(255);
  if (img.baked) { const b = bytes(img.mask), m = new Uint8Array(4096); for (let i = 0; i < 4096; i++) m[i] = b[i >> 3] >> (i & 7) & 1 ? 255 : 0; return m; }
  const kept = S.maskOf(img); if (kept) return kept;
  const c = C.cv(64, 64), g = c.getContext('2d'); g.drawImage(img, 0, 0, 64, 64);
  const d = g.getImageData(0, 0, 64, 64).data, m = new Uint8Array(64 * 64); for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3]; return m;
}
const hitOpaque = (piece, uv) => piece.mask[(clamp(63 - Math.floor(uv.y * 64), 0, 63)) * 64 + clamp(Math.floor(uv.x * 64), 0, 63)] > 90;

// 平贴在页上的东西
const decals = {};
function makeDecal(d) {
  const L = leaves[d.face >> 1], back = d.face & 1, tex = texOf(d.canvas, false, spreadOfFace(d.face));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(d.w, d.h), new THREE.MeshLambertMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  const g = new THREE.Group(); g.add(m); m.rotation.x = -HALF; m.rotation.z = d.rot || 0; m.position.y = 0.012; root.add(g);
  decals[d.id] = { ...d, L, back, g, m, a: 0, target: 0, slam: 0 };
}
function placeDecal(o) {
  const L = o.L, c = L.at(o.back ? L.width - o.x : o.x, (o.z - L.depth / 2) / (L.depth / 2)), off = (o.back ? -1 : 1) * TH2;
  o.g.position.set(c.x - Math.sin(c.a) * off, c.y + Math.cos(c.a) * off, c.z); o.g.rotation.set(0, 0, c.a + (o.back ? PI : 0));
  const k = o.slam > 0 ? 1 + 0.55 * Math.pow(o.slam, 2) : 1; o.m.scale.set(k, k, k); o.m.material.opacity = o.a;
  o.g.visible = o.a > 0.01 && (o.L.visible);
}

// 纸上某一点（离书脊 s 厘米、第 zr 行，-1 上边 +1 下边）在 root 里的位置和法线。超出页边就顺着最后一段往外延
const _pa = new THREE.Vector3(), _pb = new THREE.Vector3();
function leafPoint(L, s, zr, out, nrm) {
  if (L.sheet) return L.sheet.point(s, zr, out, nrm);
  const c = Math.cos(L.va), sn = Math.sin(L.va); out.set(c * s, L.py + sn * s, zr * L.depth / 2); nrm.set(-sn, c, 0);
}
const stuck = [];
const STUCK_NX = 6, STUCK_NZ = 8;
function makeStuck(d) {
  const L = leaves[d.face >> 1], back = d.face & 1, nx = STUCK_NX, nz = STUCK_NZ;
  const g = new THREE.BufferGeometry(), n = (nx + 1) * (nz + 1), uv = new Float32Array(n * 2), idx = [];
  for (let k = 0; k <= nz; k++) for (let j = 0; j <= nx; j++) uv.set([j / nx, 1 - k / nz], (k * (nx + 1) + j) * 2);
  for (let k = 0; k < nz; k++) for (let j = 0; j < nx; j++) { const a = k * (nx + 1) + j, b = a + nx + 1, c = b + 1, e = a + 1; idx.push(a, b, e, b, c, e); }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  const tex = texOf(d.canvas, false, spreadOfFace(d.face)), bw = d.canvas.width, bh = d.canvas.height;
  const back2 = C.art('stuckback:' + d.id, bw, bh, (bg) => { bg.drawImage(d.canvas, 0, 0); bg.globalCompositeOperation = 'source-in'; bg.fillStyle = d.tape ? '#e9e2d6' : '#f1ece2'; bg.fillRect(0, 0, bw, bh); });
  const fm = new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5, transparent: !!d.tape, opacity: d.tape ? 0.92 : 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  const bm = new THREE.MeshLambertMaterial({ map: texOf(back2, false, spreadOfFace(d.face)), alphaTest: 0.5, side: THREE.BackSide });
  const m = new THREE.Mesh(g, fm), mb = new THREE.Mesh(g, bm); m.castShadow = mb.castShadow = true; m.receiveShadow = true; m.frustumCulled = mb.frustumCulled = false;
  root.add(m, mb);
  const o = { ...d, L, back, m, mb, g, mask: alphaMask(d.canvas), th: 0, thv: 0, ptb: L.tb };
  m.userData.stuck = mb.userData.stuck = o; stuck.push(o); return o;
}
const _sp = new THREE.Vector3(), _sn = new THREE.Vector3();
function placeStuck(o, dt) {
  const L = o.L, nx = STUCK_NX, nz = STUCK_NZ, P = o.g.attributes.position.array, cr = Math.cos(o.rot || 0), sr = Math.sin(o.rot || 0);
  // 掀起来：弹簧拉回；翻页甩得快时，没粘住的那头也会被带起来一点
  if (o.hinge !== null) {
    const w = (L.tb - o.ptb) / Math.max(dt, 1e-3); o.ptb = L.tb;
    o.thv += (-60 * o.th - 6 * o.thv + Math.min(Math.abs(w), 8) * 1.2) * dt; o.th += o.thv * dt;
    if (o.th < 0) { o.th = 0; o.thv = Math.abs(o.thv) * 0.25; } if (o.th > 0.9) { o.th = 0.9; o.thv = 0; }
    if (o.th === 0 && o.thv < 0.05) o.thv = 0; // 落回去了
  }
  if (o.placed && !L.dirty && o.th === 0) return; o.placed = true;
  const lift = (o.tape ? 0.022 : 0.03) + TH2, sg = o.back ? -1 : 1;
  for (let k = 0; k <= nz; k++) for (let j = 0; j <= nx; j++) {
    let lx = (j / nx - 0.5) * o.w, lz = (k / nz) * o.h, up = 0;
    if (o.hinge !== null && o.th > 0) { const dd = Math.max(0, lz - o.hinge); lz = o.hinge + dd * Math.cos(o.th) + Math.min(lz, o.hinge) - o.hinge; up = dd * Math.sin(o.th); }
    lz -= o.h / 2;
    const fx = o.x + lx * cr - lz * sr, fz = o.z + lx * sr + lz * cr;
    const s = o.back ? L.width - fx : fx, zr = (fz - L.depth / 2) / (L.depth / 2);
    leafPoint(L, s, zr, _sp, _sn); _sp.addScaledVector(_sn, sg * (lift + up));
    P.set([_sp.x, _sp.y, _sp.z], (k * (nx + 1) + j) * 3);
  }
  o.g.attributes.position.needsUpdate = true; o.g.computeVertexNormals(); o.g.computeBoundingSphere();
}
const stuckExposed = (o) => (o.back ? o.L.i === nTurned - 1 : o.L.i === nTurned); // 贴在朝上露着的那面
function stuckTap(o) {
  if (o.hinge === null || !stuckExposed(o)) return false; // 只有露着的照片能掀
  o.thv += 7.5; sfx.flap({ size: 0.22, up: true }); setTimeout(() => sfx.flap({ size: 0.16, up: false }), 420); return true;
}

// 书签带：一头粘在书脊顶上，夹在第 3 章右页上，从书底下垂出来落在桌上。点一下翻到它夹着的那页
const RIB = { leaf: SP.wish, spread: SP.wish, NP: 28, NT: 18, w: 0.62 };
let ribbon = null;
function ribbonInit() {
  const n = (RIB.NP + RIB.NT) * 2, g = new THREE.BufferGeometry(), uv = new Float32Array(n * 2), idx = [];
  for (let i = 0; i < n / 2; i++) uv.set([0, 0, 1, 0], i * 4);
  for (let i = 0; i < n / 2 - 1; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  const tex = texOf(C.ribbonArt(), false, 0), m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
  m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.ribbon = true; root.add(m);
  ribbon = { m, g, pts: Array.from({ length: RIB.NP + RIB.NT }, () => new THREE.Vector3()), nr: Array.from({ length: RIB.NP + RIB.NT }, () => new THREE.Vector3()), wig: 0, wigv: 0 };
}
const _t = new THREE.Vector3(), _sd = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
function ribbonUpdate(dt) {
  const L = leaves[RIB.leaf], R = ribbon, pts = R.pts, nr = R.nr, NP = RIB.NP;
  R.wigv += (-50 * R.wig - 4 * R.wigv) * dt; R.wig += R.wigv * dt;
  if (Math.abs(R.wig) + Math.abs(R.wigv) < 1e-3) { R.wig = R.wigv = 0; if (R.placed && !L.dirty) return; } R.placed = true;
  for (let i = 0; i < NP; i++) {
    const t = i / (NP - 1), z = -0.25 + t * (L.depth + 0.25), s = 1.5 + 0.8 * t + 0.5 * Math.sin(t * 3.3 + 0.4);
    leafPoint(L, s, (z - L.depth / 2) / (L.depth / 2), pts[i], nr[i]); pts[i].addScaledVector(nr[i], 0.035 + TH2);
  }
  // 尾巴：从下边垂下去，落到桌上再往前拖一段
  const E = pts[NP - 1], H = Math.max(0, E.y - 0.012), t0 = _t.subVectors(E, pts[NP - 3]).normalize();
  const b1 = E.clone().addScaledVector(t0, 0.35 + 0.25 * Math.min(H, 2)), q = new THREE.Vector3(E.x + 0.25, 0.012, E.z + 0.7 + 0.45 * Math.min(H, 3)), b2 = q.clone().add(new THREE.Vector3(-0.05, 0, -0.45));
  const NB = 8;
  for (let i = 0; i < RIB.NT; i++) {
    const p = pts[NP + i], nn = nr[NP + i];
    if (i < NB) { const u = (i + 1) / NB, a = (1 - u) ** 3, b = 3 * (1 - u) ** 2 * u, c = 3 * (1 - u) * u * u, d = u ** 3; p.set(0, 0, 0).addScaledVector(E, a).addScaledVector(b1, b).addScaledVector(b2, c).addScaledVector(q, d); nn.copy(nr[NP - 1]).lerp(UP, u).normalize(); }
    else { const u = (i - NB + 1) / (RIB.NT - NB), wob = R.wig * Math.sin(u * 3); p.set(q.x + Math.sin(u * 1.6) * 0.9 + wob * u, 0.012, q.z + u * 3.6); nn.copy(UP); }
  }
  // 按长度算 v，做成带子
  const P = R.g.attributes.position.array, UV = R.g.attributes.uv.array, N = pts.length; let len = 0; const acc = [0];
  for (let i = 1; i < N; i++) { len += pts[i].distanceTo(pts[i - 1]); acc.push(len); }
  for (let i = 0; i < N; i++) {
    _t.subVectors(pts[Math.min(N - 1, i + 1)], pts[Math.max(0, i - 1)]).normalize(); _sd.crossVectors(nr[i], _t).normalize().multiplyScalar(RIB.w / 2);
    P.set([pts[i].x - _sd.x, pts[i].y - _sd.y, pts[i].z - _sd.z, pts[i].x + _sd.x, pts[i].y + _sd.y, pts[i].z + _sd.z], i * 6);
    const v = acc[i] / len; UV[i * 4 + 1] = v; UV[i * 4 + 3] = v;
  }
  R.g.attributes.position.needsUpdate = R.g.attributes.uv.needsUpdate = true; R.g.computeVertexNormals(); R.g.computeBoundingSphere();
}
// 书签带只有半厘米宽，手指不好点：落在桌上那段尾巴附近 18 像素以内都算点到
const _pr = new THREE.Vector3();
function nearRibbonTail(cx, cy) {
  let best = 1e9, px = 0, py = 0;
  for (let i = RIB.NP; i < ribbon.pts.length; i++) {
    _pr.copy(ribbon.pts[i]); root.localToWorld(_pr); _pr.project(camera);
    const x = (_pr.x + 1) / 2 * VW, y = (1 - _pr.y) / 2 * CH - UNDER.t;
    if (i > RIB.NP) { const dx = x - px, dy = y - py, L2 = dx * dx + dy * dy || 1, t = clamp(((cx - px) * dx + (cy - py) * dy) / L2, 0, 1); best = Math.min(best, Math.hypot(cx - px - t * dx, cy - py - t * dy)); }
    px = x; py = y;
  }
  return best < 18;
}
function ribbonTap() {
  sfx.flap({ size: 0.2, up: true }); ribbon.wigv += 6;
  if (nTurned !== RIB.spread) jumpTo(RIB.spread);
}

// 索引标签
const tabs = C.TABS.map((t) => {
  const g = new THREE.Group(), geo = new THREE.PlaneGeometry(1.25, 2.0).rotateX(-HALF), img = C.tabArt(t);
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: texOf(img, false, 0) }));
  const mb = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: texOf(img, true, 0), side: THREE.BackSide }));
  m.position.x = mb.position.x = 0.45; m.castShadow = true; g.add(m, mb); root.add(g); m.userData.tab = mb.userData.tab = t; return { ...t, g, m, mb };
});

// ------------------------------------------------------------------ 物理：翻页
let nTurned = 0; // 已经翻到左边的张数 = 当前跨页
const INNER = [], SHUT = [C.CV === 5 ? 0.85 : BOW + 0.06, 1]; // SHUT：合上时硬壳在书脊边、书口边被垫起来几成
function stepLeaves(dt) {
  for (const L of leaves) {
    if (!L.cover) { if (L.sheet.awake) stepSheet(L, dt); continue; }
    let a = -15 * Math.cos(L.tb) - (1.6 + 0.15 * Math.abs(L.wb)) * L.wb;
    if (L.goal !== null && !L.drag) a += 9 * (L.goal - L.tb);
    if (L.drag) a += 230 * (L.drag.target - L.tb) - 13 * L.wb;
    L.wb += a * dt; L.tb += L.wb * dt;
    if (L.tb < 0) { if (L.wb < -0.7) landed(L, -L.wb); L.tb = 0; if (L.wb < 0) L.wb *= -0.22; }
    if (L.tb > PI) { if (L.wb > 0.7) landed(L, L.wb); L.tb = PI; if (L.wb > 0) L.wb *= -0.22; }
  }
  // 后一张不能翻到前一张前面
  for (let i = 1; i < N - 2; i++) { const A = leaves[i].sheet, B = leaves[i + 1].sheet; if (A.awake && B.awake) keepOrder(A, B); }
  const f = leaves[0], b = leaves[N - 1], a1 = leaves[1].tb, a2 = leaves[N - 2].tb;
  if (f.tb < a1) { f.tb = a1; f.wb = Math.max(f.wb, 0); } if (b.tb > a2) { b.tb = a2; b.wb = Math.min(b.wb, 0); }
}
// 一张内页的一小步：手捏着、手指拖着、掀页角，或者松了手自己落
const GR = W * 0.97;
function stepSheet(L, dt) {
  const S = L.sheet, h = L.hand, d = L.drag; S.blow = 0;
  if (h) {
    h.t += dt; const u = Math.min(1, h.t / h.dur), th = lerp(h.th0, h.th1, Math.pow(u, 1.45));
    S.grip = { s: GR, zr: h.zr, x: GR * Math.cos(th) * 0.985, y: S.root + GR * 0.9 * Math.sin(th) + 0.05, k: 0.5 * Math.min(1, h.t / 0.07) };
    if (u >= 1) { L.hand = null; S.grip = null; }
  } else if (d) { const k = 1 - Math.exp(-dt * 38); d.x += (d.tx - d.x) * k; d.y += (d.ty - d.y) * k; S.grip = d; }
  else if (L.pkT > 0 && L.goal !== null) { const sg = L.side < 0.5 ? 1 : -1; S.grip = { s: GR, zr: 0.92 * L.pz, x: sg * (GR - 1.3 * L.pkT), y: L.py + 2.5 * L.pkT, k: 0.06 }; }
  else { S.grip = null; if (L.goal !== null) { const a = S.colAngle(13); if (L.goal > 1 && a < 1.95) S.blow = 1150; if (L.goal < 1 && a > PI - 1.95) S.blow = -1150; } }
  S.step(dt);
}
function layout(dt = 1 / 60) {
  for (const L of leaves) {
    if (L.sheet && L.sheet.awake) {
      const S = L.sheet, t0 = L.tb; L.tb = S.turn(); L.wb = lerp(L.wb, (L.tb - t0) / Math.max(dt, 1e-3), 0.4);
      const gap = S.tipGap(); if (gap > 2.5) L.air = true; else if (L.air && gap < 0.5 && !L.drag && !L.hand) { L.air = false; landed(L, clamp(S.vmax / 22, 0.8, 6)); }
      const free = !L.hand && !L.drag && !(L.pkT > 0), home = L.goal === null ? false : Math.abs(L.goal - L.tb) < 0.12 * PI;
      S.quiet = free && home && S.vmax < 3 ? S.quiet + 1 : 0; if (S.quiet > 6) { S.awake = false; S.settle = 1; S.grip = null; L.tb = L.goal; L.wb = 0; }
    }
    L.side = clamp(L.tb / PI, 0, 1);
  }
  const front = leaves[0], back = leaves[N - 1], sm = (x) => sstep(0, 1, x), open = sm(front.side) * (1 - sm(back.side)), bR = back.t * (1 - back.side), bL = front.t * front.side;
  if (!INNER.length) INNER.push(...leaves.filter((L) => !L.cover)); measureGaps();
  openK = open;
  // 每边有多厚 = 纸本身（p）+ 纸和纸之间的缝（g）。纸翻到哪边，它下面那道缝就算在哪边
  let pR = 0, pL = 0, gR = 0, gL = 0; for (const L of INNER) { pR += L.th * (1 - L.side); gR += gaps[L.i + 1] * (1 - L.side); pL += L.th * L.side; gL += gaps[L.i] * L.side; }
  // 翻开时左右两边一样高，两页才对得齐：纸少的那边松一点，纸多的那边压实一点
  const even = (p, g) => (C.CV === 5 ? clamp((LEVEL - p) / Math.max(g, 0.1), 0.32, 1.7) : SAG), sR = lerp(1, even(pR, gR), open), sL = lerp(1, even(pL, gL), open); press = Math.max(sR, sL);
  for (const L of INNER) { L.sheet.up[0] = gaps[L.i] * 0.45 * Math.min(1, sR); L.sheet.up[1] = gaps[L.i + 1] * 0.45 * Math.min(1, sL); } // 翘起来的边碰不到上面那张
  gR *= sR; gL *= sL;
  const gut = C.BOOK.tCover + 0.16 * (pR + pL + gR + gL); // 书脊沟底的高度
  let r = pR, rg = gR, l = 0, lg = 0;
  for (const L of INNER) {
    const S = L.sheet, o = 1 - L.side; l += L.th * L.side; lg += gaps[L.i] * L.side * sL; setSurf(S.R, bR + r + rg - TH2, gut, open, rg); setSurf(S.L, bL + l + lg - TH2, gut, open, lg);
    if (L.twin) { const d = TH + TWIN; setSurf(L.twin.R, bR + r + rg - TH2 - d, gut - d * 0.3, open, rg); setSurf(L.twin.L, bL + l + lg - TH2 - d, gut - d * 0.3, open, lg); L.twin.up[0] = S.up[0] * 0.8; L.twin.up[1] = S.up[1] * 0.8; } r -= L.th * o; rg -= gaps[L.i + 1] * o * sR;
    S.root = lerp(S.R.g, S.L.g, L.side); L.py = (L.side < 0.5 ? S.R.F : S.L.F) + TH2;
    L.moving = S.awake || S.settle > 0;
  }
  // 硬壳压在这摞纸上：书脊那边低，书口那边高，合不严
  gR += gaps[1] * (1 - front.side) * sR; gL += gaps[N - 1] * back.side * sL; const slope = (g) => Math.atan((SHUT[1] - SHUT[0]) * g / CW);
  front.py = lerp(bR + pR + SHUT[0] * gR, 0, sm(front.side)) + front.t / 2; back.py = lerp(0, bL + pL + SHUT[0] * gL, sm(back.side)) + back.t / 2;
  front.va = front.tb + slope(gR) * (1 - front.side) ** 2; back.va = back.tb - slope(gL) * back.side ** 2;
  for (const L of [front, back]) L.moving = !!L.drag || Math.abs(L.wb) > 0.01 || (L.tb > 0.002 && L.tb < PI - 0.002) || (L.goal !== null && Math.abs(L.goal - L.tb) > 0.002);
  // 只显示每边最上面那张和正在动的
  let topR = -1, topL = -1;
  for (let i = 0; i < N; i++) { const L = leaves[i]; if (L.moving) continue; if (L.side < 0.5 && topR < 0) topR = i; if (L.side >= 0.5) topL = i; }
  for (const L of leaves) { L.visible = L.cover || L.moving || L.i === topR || L.i === topL; L.group.visible = L.visible; L.update(dt); }
  const pile = (f) => INNER.filter(f).flatMap((L) => [...(L.visible ? [] : [L]), ...(L.twin && !L.moving ? [{ i: L.i + 0.5, sheet: L.twin }] : [])]); setPile(piles[0], pile((L) => L.side < 0.5)); setPile(piles[1], pile((L) => L.side >= 0.5));
  spine.scale.y = Math.max(0.2, Math.abs(front.py - back.py) + C.BOOK.tCover); spine.position.set(-0.17, (front.py + back.py) / 2, 0); if (C.CV >= 4) { spine.position.x = 0.05; spine.scale.x = lerp(1, 0.25, open); }
  const n = leaves.filter((L) => (L.goal === PI) || (L.goal === null && L.tb > HALF)).length;
  if (n !== nTurned) { nTurned = n; onSpread(n); }
}
// 手指拖着纸：横着走多少纸就跟多少，竖着能拎得更高。r 是捏住的地方离书脊多远
function pullTo(d, x, y, root) {
  const m = d.s * 0.985, c = clamp(x, -m, m), top = Math.sqrt(Math.max(0, m * m - c * c)); d.tx = c; d.ty = root + clamp(Math.max(y - root, top * 0.8), 0, top);
}

// ------------------------------------------------------------------ 声音
const sfx = new PaperSound({ spacing: 0.12, spacingJitter: 0.04, volume: 0.9 }), foley = new Foley(sfx); // 有录音的放录音，没有的用合成纸声
// iPhone 拨到静音时，网页声音默认也静音。设成 playback 后按媒体播放处理，静音模式下照常响，音量键照常管用
function audioMode(t) { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (e) { /* 不支持就算了 */ } }
audioMode('playback');
let muted = false;
const music = new Music(); // 背景音乐是现场合成的八音盒，不用音频文件
// 切到别的 app、锁屏：声音停下来，回来再接着放
document.addEventListener('visibilitychange', () => { const c = sfx.ctx; if (c) document.hidden ? c.suspend() : c.resume(); });
function landed(L, w) {
  const now = performance.now(); if (now - L.landT < 250) return; L.landT = now;
  const pan = L.tb > HALF ? -0.4 : 0.4; if (!(L.cover && foley.play('thump', { gain: 0.8, pan }))) sfx.flap({ size: L.cover ? 0.9 : clamp(0.35 + w * 0.06, 0.35, 0.7), up: false, pan });
  desk.wind(L.tb > HALF ? -1 : 1, (L.cover ? 1 : 0.55) * clamp(w / 5, 0.4, 1.2));
  bump.v -= (L.cover ? 5 : 1.6) * clamp(w / 4, 0.3, 1.3); bump.w += (L.tb > HALF ? 1 : -1) * (L.cover ? 0.1 : 0.03) * clamp(w / 4, 0.3, 1.3);
  for (const p of pieces) if (p.u > 0.6) p.wobv += (Math.random() - 0.5) * (L.cover ? 1.4 : 0.8);
  if (L.i === 0 && L.tb > HALF && leaves[1].goal === 0) leaves[1].sheet.kick(34);
}
// 书自己的分量：放下来会沉一下、歪一下，马上稳住
const bump = { y: 0, v: 0, r: 0, w: 0 }, intro = { on: false, y: 0, v: 0, a: 0, w: 0, hits: 0, t: 0 };
// 推着书走（只有风景版有）：按住书不动一小会儿，书就跟着手走。书很沉，起步慢、停手还会滑一点，停下来沉一下，地上留下印子。
// 书在程序里一直待在原点，动的是地面和镜头，翻页、点按都不受影响。p 书在地上的位置，f 镜头跟到了哪里
const haul = { on: false, home: false, px: 0, pz: 0, vx: 0, vz: 0, tx: 0, tz: 0, fx: 0, fz: 0, up: 0, ax: 0, az: 0, lx: 1e9, lz: 0, key: '', moving: false };
const bookSpan = () => { const L = leaves[0].tb > HALF, R = leaves[N - 1].tb < HALF; return [haul.px - (L ? W + 1.2 : -0.4), haul.px + (R ? W + 1.2 : -0.4)]; };
function groundPoint(e, y = 0) { aim(e); const q = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -y), new THREE.Vector3()); if (!q) return null; q.x += haul.px; q.z += haul.pz; return q; }
function haulStart(s, e) { const q = groundPoint(e, 2.5); if (!q) return; s.kind = 'haul'; haul.on = haul.moving = true; haul.home = false; haul.ox = q.x - haul.px; haul.oz = q.z - haul.pz; haul.tx = haul.px; haul.tz = haul.pz; blowHold = false; lg.hold = false; clearPeek(); bump.v += 3; foley.play('land', { gain: 0.35, rate: 0.7 }); if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) {} }
function haulTo(e) { const q = groundPoint(e, 2.5), tall = VW / VH < 0.8; if (!q) return; haul.tx = clamp(q.x - haul.ox, tall ? -4 : -6.5, tall ? 4 : 6.5); haul.tz = clamp(q.z - haul.oz, -4, 5); }
function haulUpdate(dt) {
  const st = desk.vista; if (!st) return; const h = haul;
  { const key = (st.meadow ? 'g' : 's') + (leaves[0].tb > HALF ? 1 : 0) + (leaves[N - 1].tb > HALF ? 1 : 0); if (key !== h.key && !intro.on) { h.key = key; if (!st.meadow) { const [a, b] = bookSpan(); st.print(a, b, h.pz - D / 2 - 1, h.pz + D / 2 + 1, 0.5); } } } // 书在雪里压出的窝
  if (h.moving || h.home) {
    const n = Math.ceil(dt * 120), s = dt / n; let ax = 0, az = 0;
    for (let i = 0; i < n; i++) { if (h.on || h.home) { ax = (h.tx - h.px) * 46 - h.vx * 10.5; az = (h.tz - h.pz) * 46 - h.vz * 10.5; } else { ax = -h.vx * 6.5; az = -h.vz * 6.5; } h.vx += ax * s; h.vz += az * s; h.px += h.vx * s; h.pz += h.vz * s; }
    h.ax = lerp(h.ax, ax, 0.2); h.az = lerp(h.az, az, 0.2); const sp = Math.hypot(h.vx, h.vz);
    if (Math.hypot(h.px - h.lx, h.pz - h.lz) > 0.4) { h.lx = h.px; h.lz = h.pz; const [a, b] = bookSpan(); st.print(a, b, h.pz - D / 2 - 1, h.pz + D / 2 + 1, 0.86); }
    if (!h.on && sp < 0.12 && (!h.home || Math.hypot(h.tx - h.px, h.tz - h.pz) < 0.05)) { h.moving = h.home = false; h.vx = h.vz = 0; bump.v -= 3.2; bump.w += (h.ax > 0 ? 1 : -1) * 0.04; if (!foley.play('thump', { gain: 0.55 })) sfx.flap({ size: 0.7, up: false }); }
  } else if (h.ax || h.az) { h.ax *= Math.exp(-dt * 12); h.az *= Math.exp(-dt * 12); if (Math.abs(h.ax) + Math.abs(h.az) < 0.01) h.ax = h.az = 0; }
  const g = h.on ? 1 : 0; if (h.up !== g) h.up = Math.abs(g - h.up) < 0.01 ? g : h.up + (g - h.up) * (1 - Math.exp(-dt * 9));
  if (!h.on) { const k = 1 - Math.exp(-dt * 3); h.fx = Math.abs(h.px - h.fx) < 0.003 ? h.px : lerp(h.fx, h.px, k); h.fz = Math.abs(h.pz - h.fz) < 0.003 ? h.pz : lerp(h.fz, h.pz, k); }
  if (h.px !== h.sx || h.pz !== h.sz) { h.sx = h.px; h.sz = h.pz; shove(); }
  desk.root.position.set(-h.px, 0, -h.pz);
}
// 信封、贴纸在书要经过的地方：被书推着走，不会压到书底下穿过去；书退回去，它们也慢慢回原处
const _bx = new THREE.Box3(), _sz = new THREE.Vector3();
function shove() {
  const [a, b] = bookSpan(), z0 = haul.pz - D / 2 - 1, z1 = haul.pz + D / 2 + 2.2;
  for (const o of props?.list || []) {
    const g = o.g; if (!g) continue; const s = o.sh || (o.sh = { x: 0, z: 0, ax: NaN, az: NaN }), bx = g.position.x === s.ax ? g.position.x - s.x : g.position.x, bz = g.position.z === s.az ? g.position.z - s.z : g.position.z;
    if (!o.half) { g.updateWorldMatrix(true, true); _bx.setFromObject(g).getSize(_sz); o.half = [_sz.x / 2, _sz.z / 2]; } const [hx, hz] = o.half, gap = o.wide ? 1.4 : 3.2, l = a - gap - hx, r = b + gap + hx, t = z0 - hz, d = z1 + hz; let x = bx, z = bz;
    if (bx > l && bx < r && bz > t && bz < d) { const c = [[bx - l, 0], [r - bx, 1], [bz - t, 2], [d - bz, 3]].sort((p, q) => p[0] - q[0])[0][1]; if (c === 0) x = l; else if (c === 1) x = r; else if (c === 2) z = t; else z = d; }
    s.x = x - bx; s.z = z - bz; g.position.x = s.ax = x; g.position.z = s.az = z;
  }
}
// 手机倾斜时，画面跟着轻轻偏一点。手抖的小动静不算，免得一直重画
const lean = { x: 0, y: 0, tx: 0, ty: 0 };
function leanUpdate(dt) {
  if (C.CV !== 5 || !tilt.on || !tilt.base) return; const a = clamp(tilt.r - tilt.base[0], -0.5, 0.5), b = clamp(tilt.d - tilt.base[1], -0.5, 0.5);
  if (Math.hypot(a - lean.tx, b - lean.ty) > 0.022) { lean.tx = a; lean.ty = b; } const k = 1 - Math.exp(-dt * 6); lean.x = Math.abs(lean.tx - lean.x) < 1e-3 ? lean.tx : lerp(lean.x, lean.tx, k); lean.y = Math.abs(lean.ty - lean.y) < 1e-3 ? lean.ty : lerp(lean.y, lean.ty, k);
}
function bookUpdate(dt) {
  // 书整本轻轻一弹的弹簧很硬：一步算 43 毫秒以上会越算越大（静置半分钟后一帧是 48 毫秒，书和影子会越抖越厉害）。
  // 所以按每步不超过 1/120 秒分几步算；弹完了直接归零，画面才能真正停下来
  if (bump.y || bump.v || bump.r || bump.w) {
    const n = Math.ceil(dt * 120), h = dt / n;
    for (let i = 0; i < n; i++) { bump.v += (-520 * bump.y - 34 * bump.v) * h; bump.y += bump.v * h; bump.w += (-420 * bump.r - 26 * bump.w) * h; bump.r += bump.w * h; }
    if (Math.abs(bump.y) + Math.abs(bump.v) + Math.abs(bump.r) + Math.abs(bump.w) < 1e-6) bump.y = bump.v = bump.r = bump.w = 0;
  }
  let y = Math.min(0, bump.y) * 0.5, r = bump.r * 0.25;
  if (intro.on) { // 开场：书从上面掉到桌垫上，书脊先着地，另一边再拍下来
    intro.t += dt; if (intro.t < 0.22) { root.position.y = intro.y; root.rotation.z = intro.a; return; }
    if (!intro.landed) { intro.v -= 420 * dt; intro.y += intro.v * dt; if (intro.y <= 0) { intro.y = 0; intro.v = intro.v < -40 ? -intro.v * 0.16 : 0; if (!intro.hits++) { intro.w = -1.4; thump(0.6); } else if (!intro.v) intro.landed = true; } }
    if (intro.hits) { intro.w -= 16 * dt; intro.a += intro.w * dt; if (intro.a <= 0) { intro.a = 0; if (intro.w < -0.6) { if (!intro.slap) { intro.slap = true; leaves[0].wb = 3.0; thump(1.15); bud.hopAt = tNow + 0.45; } intro.w *= -0.2; } else { intro.w = 0; if (intro.landed) intro.on = false; } } }
    y += intro.y; r += intro.a; const k = 1 / (1 + intro.y * 0.16); for (const b of blobs) b.scale.setScalar(1 + intro.y * 0.02), b.material.opacity *= k;
  }
  y += haul.up * 0.35; r -= clamp(haul.ax * 0.00016, -0.03, 0.03);
  root.position.y = y; root.rotation.z = r; root.rotation.x = intro.on ? -intro.a * 0.35 : clamp(haul.az * 0.00014, -0.024, 0.024);
}
function thump(k) { desk.wind(-1, k); desk.wind(1, k); if (!foley.play('thump', { gain: clamp(k, 0.5, 1.2) })) sfx.flap({ size: 0.95, up: false }); bump.v -= 5 * k; }
function startIntro() { Object.assign(intro, { on: true, y: 26, v: 0, a: 0.2, w: 0, hits: 0, landed: false, slap: false, t: 0 }); bud.p.set(-6.5, 0, 9.5); bud.hopAt = -1; cam.cur.zoom = 1.16; }
function lift(L) { const pan = L.tb > HALF ? -0.4 : 0.4; if (!foley.play(L.cover ? 'cover' : 'turn', { pan })) sfx.flap({ size: L.cover ? 0.8 : 0.5, up: true, pan }); }
function noiseBurst(dur, f0, f1, gain) {
  const ctx = sfx.ctx; if (!ctx || muted) return; const n = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) { const t = i / n; d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2) * Math.min(1, t * 30); }
  const src = ctx.createBufferSource(); src.buffer = b; const bq = ctx.createBiquadFilter(); bq.type = 'bandpass'; bq.frequency.setValueAtTime(f0, ctx.currentTime); bq.frequency.exponentialRampToValueAtTime(f1, ctx.currentTime + dur); bq.Q.value = 0.8;
  const g = ctx.createGain(); g.gain.value = gain; src.connect(bq); bq.connect(g); g.connect(ctx.destination); src.start();
}
function tone(freq, dur = 0.18, gain = 0.05) {
  const ctx = sfx.ctx; if (!ctx || muted) return; const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = freq;
  g.gain.setValueAtTime(0, ctx.currentTime); g.gain.linearRampToValueAtTime(gain, ctx.currentTime + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur + 0.05);
}
async function unlockAudio() {
  const ctx = sfx.unlock(); music.load(ctx); foley.load(ctx);
}
// 屏幕页的那一小段：8-bit 方波，节拍和像素动画对齐（150 BPM，一格 16 分音符 = 0.1 秒）。全是现合成的
function playBeat() {
  const ctx = sfx.ctx; if (!ctx || muted) return; const t0 = ctx.currentTime + 0.02, bus = ctx.createGain(); bus.gain.value = 0.5; bus.connect(ctx.destination);
  const blip = (t, f, d = 0.09, v = 0.07, type = 'square', f2) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0 + t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + t + d); g.gain.setValueAtTime(v, t0 + t); g.gain.exponentialRampToValueAtTime(0.0008, t0 + t + d); o.connect(g); g.connect(bus); o.start(t0 + t); o.stop(t0 + t + d + 0.02); };
  [523, 523, 523, 523, 659, 659].forEach((f, i) => { blip(i * 0.2, f, 0.12); blip(i * 0.2, f / 2, 0.08, 0.05, 'triangle'); }); // 前六下
  [659, 784, 880, 1047].forEach((f, i) => blip(1.2 + i * 0.1, f, 0.08)); // 往上爬的四下
  for (let i = 0; i < 4; i++) blip(1.6 + i * 0.1, 784, 0.06, 0.06); // 连打
  for (let i = 0; i < 8; i++) blip(2.0 + i * 0.05, 300 + Math.random() * 900, 0.04, 0.04, 'sawtooth'); // 卡顿
  blip(2.4, 1047, 0.4, 0.06, 'square', 131); // 往下滑
  setTimeout(() => bus.disconnect(), 4000);
}

// ------------------------------------------------------------------ 翻页操作
const queue = [];
let tNow = 0, lastInput = 0;
// 静置 20 秒（没碰屏幕、没动鼠标、书上也没东西在动）以后，Clawd 的呼吸、立体件的轻晃、水珠的流动慢慢停下来。
// 画面不变就不用重画，省电；一碰屏幕或动一下鼠标，马上恢复
let ambK = 1, lastAct = 0; const AMB_IDLE = +(Q.get('idle') || 20); // ?idle=3 测试用：3 秒就开始停
function ambUpdate(dt) {
  const live = tNow - Math.max(lastInput, lastAct, busyT) < AMB_IDLE;
  if (live) ambK = ambK > 0.999 ? 1 : ambK + (1 - ambK) * (1 - Math.exp(-dt * 3));
  else ambK = ambK < 2e-3 ? 0 : ambK * Math.exp(-dt * 1.3); // 大约 4 秒慢慢停下
}
function flip(L, dir) {
  if (!L) return; L.goal = dir > 0 ? PI : 0; L.drag = null; L.pkT = 0; lift(L);
  if (L.cover) { L.wb += dir * 2.6; return; }
  // 像用手从右下角捻起来，送过一半就松手，让它自己落下去
  const S = L.sheet; S.wake(); const th0 = clamp(S.colAngle(NU), 0.03, PI - 0.03), th1 = dir > 0 ? 2.1 : PI - 2.1;
  if (dir * (th1 - th0) > 0.15) L.hand = { t: 0, th0, th1, dur: Math.max(0.16, 0.58 * Math.abs(th1 - th0) / 2.1), zr: 0.5 };
}
function next() { if (nTurned < N) flip(leaves[nTurned], 1); }
function prev() { if (nTurned > 0) flip(leaves[nTurned - 1], -1); }
// 一次跳好几页：风景和光直接换到要去的那一页，中间经过的不换
// 中间那几页的标题、提示、排版也不换，到了再换一次；半路被手按住停下来，就按停下的那页换
let goalN = -1, passed = false; const sceneN = () => { if (goalN >= 0 && (goalN === nTurned || !pagesMoving())) { goalN = -1; if (passed) onSpread(nTurned); } return goalN >= 0 ? goalN : nTurned; };
function jumpTo(target, instant = false) {
  target = clamp(target, 0, N); queue.length = 0; goalN = instant ? -1 : target;
  if (instant) { leaves.forEach((L, i) => { L.tb = i < target ? PI : 0; L.wb = 0; L.goal = L.tb; L.drag = L.hand = null; if (L.sheet) { L.sheet.awake = false; L.sheet.settle = 0; L.key = null; } }); return; }
  let k = 0;
  if (target > nTurned) for (let i = nTurned; i < target; i++) queue.push({ at: tNow + 0.14 * k++, L: leaves[i], dir: 1 });
  else for (let i = nTurned - 1; i >= target; i--) queue.push({ at: tNow + 0.14 * k++, L: leaves[i], dir: -1 });
}

// ------------------------------------------------------------------ 镜头
// 手机竖着拿时镜头更往下看：一页更高，字更正
const PITCH = () => (C.CV === 5 ? (VW / VH < 0.8 ? 0.80 : 0.54) : VW / VH < 0.8 ? 1.0 : 0.8); // 有风景时镜头放低一点，看得到远处
// 俯视得多，立着的东西会显扁：竖屏时让它们往后仰一点，正面更朝着人
const LEAN = () => (VW / VH < 0.8 ? 0.24 : 0);
const cam = { tilt: 0, yaw: 0, pitch: PITCH(), zoom: 1, tx: W / 2, px: 0, pz: 0, cur: { px: 0, pz: 0, yaw: 0, pitch: PITCH(), zoom: 1, tx: W / 2, dist: 80 }, vyaw: 0, vpitch: 0 };
// 上面的标题和下面的提示、按钮占掉的高度：书放在中间剩下的那块里
const ui = { top: 70, bot: 110, shift: 0, lift: 0 }, shiftY = () => (ui.top - ui.bot) / 2 - ui.lift;
function measureUI() {
  const t = $('#chap').getBoundingClientRect(), f = $('#foot').getBoundingClientRect();
  const short = VH < 520 && VW / VH > 1.5;
  ui.top = short ? 8 : Math.min(VH * 0.2, t.bottom + 6); if (C.CV === 5) ui.top += VH * (VW / VH < 0.8 ? 0.10 : 0.09); ui.bot = clamp(VH - f.top + 6, 0, VH * 0.3);
  // 屏幕矮的手机竖着看封面：书往上让一点，Clawd 才能站在露出来的纸条前面，不和它们叠在一起
  // 翻开时也一样：信封和贴纸挪到底了还是被“转屏”的提示压住，就把书整个往上移，上面留够标题的位置
  ui.lift = 0; if (C.CV === 5 && nTurned > 0 && nTurned < N && VW / VH < 0.8) { const h = $('#hint').getBoundingClientRect(), at = safeView(0), top = at(0, 17, -9); ui.lift = clamp(at(8, 0, envelopeEdge() - 5.6) - ((h.height ? h.top : VH - ui.bot) - 46), 0, Math.max(0, top - t.bottom - 6)); }
  if (C.CV === 5 && nTurned === 0 && VH > VW * 1.15) { const at = safeView(shutX()), y = at(10.5, 0, 17.6), top = at(10.5, 0, -D / 2 - 1); ui.lift = clamp(y - (VH - ui.bot - 14), 0, Math.max(0, top - t.bottom - 10)); }
}
// 镜头停稳以后，桌面上一个点会在屏幕的什么高度
function safeView(cx) { const p = PITCH(), d = fitDist(false, p); safeCam.copy(camera); safeCam.setViewOffset(VW, VH, 0, -shiftY(), VW, VH); safeCam.position.set(cx, 2.2 + Math.sin(p) * d, 1.2 + Math.cos(p) * d); safeCam.lookAt(cx, 2.2, 1.2); safeCam.updateMatrixWorld(); return (x, y, z) => (1 - safeV.set(x, y, z).project(safeCam).y) / 2 * VH; }
// 转屏的那一刻，标题和按钮可能还停在旧位置，量出来的高度不对，书会放得太大：一秒里再量 4 次，然后停
// 竖着看时，书下面的信封和贴纸往上挪多少：平板按比例；有风景的那版量一量，下沿不能被底部的提示压住
// 横着看、书翻开时：桌面上离书前后 z 厘米的地方，屏幕边在离书脊多远（留出 2.5% 的空）
function seenX() { const t = Math.tan(camera.fov * PI / 360) * camera.aspect * 0.95, d = openDist(), p = PITCH(); return (z) => t * (d - (z - 1.2) * Math.cos(p) + 2.2 * Math.sin(p)); }
const envelopeEdge = () => 32.4; // 竖屏时贴纸板的下沿（离书脊中点多远，厘米）
function propLift() {
  const base = clamp(VW / VH - 0.6, 0, 0.15) * 30; if (C.CV !== 5 || VW / VH >= 0.8) return base;
  const h = $('#hint').getBoundingClientRect(), top = (h.height ? h.top : VH - ui.bot) - 46, p = PITCH(), d = fitDist(false, p), q = new THREE.Vector3();
  safeCam.copy(camera); safeCam.setViewOffset(VW, VH, 0, -shiftY(), VW, VH); safeCam.position.set(0, 2.2 + Math.sin(p) * d, 1.2 + Math.cos(p) * d); safeCam.lookAt(0, 2.2, 1.2); safeCam.updateMatrixWorld();
  const env = envelopeEdge(); let u = 0; for (; u < 5.6; u += 0.2) { q.set(8, 0, env - u).project(safeCam); if ((1 - q.y) / 2 * VH < top) break; } return Math.max(base, u);
}
let uiAt = 0;
function measureSoon() { clearTimeout(uiAt); let n = 4; const again = () => { uiAt = setTimeout(() => { measureUI(); if (C.CV === 5) desk.arrange(VW / VH < 0.8, propLift(), C.CV === 5 ? seenX() : null); if (--n) again(); }, 250); }; again(); }
const shutX = () => W / 2 + (C.CV === 5 && VW / VH < 0.8 ? 1.3 : 0); // 合着时看向哪里：竖屏时纸条从书口那边伸出来，把它们算进去再居中
const openDist = () => fitDist(true, PITCH());
function fitDist(asOpen = false, pitch = cam.cur.pitch) {
  const a = camera.aspect, vf0 = camera.fov * PI / 180, hf = 2 * Math.atan(Math.tan(vf0 / 2) * a);
  const vf = 2 * Math.atan(Math.tan(vf0 / 2) * Math.max(0.4, (VH - ui.top - ui.bot) / VH));
  const open = asOpen || (nTurned > 0 && nTurned < N), tall = a < 0.8, halfW = open ? (UNDER.side ? W + 3.6 : tall ? W + (C.CV === 5 ? 2.7 : 1.0) : W + (C.CV === 5 ? 5.0 : 3.2)) : W / 2 + (tall ? (C.CV === 5 ? 5.4 : 2.4) : 3.5);
  // 竖着要放下的高度：下边是书的近边（近大远小，按 1.14 倍算），上边是立起来的东西和伸出页面的照片
  const dH = halfW / Math.tan(hf / 2), dV = (D / 2 * Math.sin(pitch) * 1.1 + 4.6 * Math.cos(pitch)) / Math.tan(vf / 2);
  // 竖着看时，书的近边离镜头最近、显得最宽：按那条边算，左右各留一条空，纸条和胶带也不碰到屏幕边
  if (C.CV === 5 && tall) { const p = pitch, dN = (open ? W + 2.2 : 13.2) / (0.94 * Math.tan(hf / 2)) + 12.2 * Math.cos(p) - 1.2 * Math.sin(p); return Math.max(dN, dV); }
  return Math.max(dH, dV) * (C.CV === 5 && !tall ? 1.06 : 1);
}
// 镜头平移、推近拉远：起步慢、中间快、停下慢。以前一开始就是最快的速度，打开封面和合上书的那一帧会顿一下
const camV = { tx: { v: 0, g: 0, at: null }, dist: { v: 0, g: 0, at: null } };
function glide(key, to, w, dt) {
  const c = cam.cur, s = camV[key]; if (s.at !== c[key]) { s.v = 0; s.g = s.at === null ? to : c[key]; if (s.at === null) c[key] = to; } // 别处直接改了位置（开机、转屏）：从那儿重新开始
  const h = Math.min(dt, 0.033), n = h > 0.017 ? 2 : 1, d = h / n;
  for (let i = 0; i < n; i++) { s.g += (to - s.g) * (1 - Math.exp(-d * 14)); s.v += (w * w * (s.g - c[key]) - 2 * w * s.v) * d; c[key] += s.v * d; }
  s.at = c[key];
}
function updateCamera(dt) {
  const k = 1 - Math.exp(-dt * 4.5), c = cam.cur;
  if (!dragState || dragState.kind !== 'orbit') { cam.yaw += cam.vyaw * dt; cam.pitch += cam.vpitch * dt; cam.vyaw *= Math.exp(-dt * 4.5); cam.vpitch *= Math.exp(-dt * 4.5); }
  // 转视角有边界：书最多侧过来 40 度，俯仰在平常的上下 0.35 以内，不会把书翻倒
  const p0 = PITCH(); cam.pitch = clamp(cam.pitch, Math.max(0.3, p0 - 0.38), Math.min(1.4, p0 + 0.35)); cam.yaw = clamp(cam.yaw, -0.7, 0.7);
  // 停手 3 秒，慢慢回到正面
  if (!dragState && tNow - lastInput > (C.CV === 5 ? 1.2 : 3)) { const r = 1 - Math.exp(-dt * (C.CV === 5 ? 2.4 : 0.9)); cam.yaw += (0 - cam.yaw) * r; cam.pitch += (p0 - cam.pitch) * r; if (cam.zoom > 0.9) { cam.zoom += (1 - cam.zoom) * r; cam.px -= cam.px * r; cam.pz -= cam.pz * r; } } // 放大看细节时不动，免得字正看着就跑了
  if (performance.now() - wh.t > 140 && dragState?.kind !== 'swipe') cam.tilt *= Math.exp(-dt * 6); // 两指上下滑、手指竖着拖，松开就弹回去
  if (pageFocus() && pf.auto && pf.side < 0 && tNow - pf.at > 3.4 && tNow - lastInput > 2.2) focusSide(1);
  cam.tx = nTurned === 0 ? shutX() : nTurned === N ? -shutX() : pageFocus() ? pf.side * (W / 2 - 0.7) : 0;
  c.yaw = lerp(c.yaw, cam.yaw, k); c.pitch = lerp(c.pitch, cam.pitch + cam.tilt, k); c.zoom = lerp(c.zoom, cam.zoom, k); glide('tx', cam.tx, 7.5, dt); c.px = lerp(c.px, cam.px, k); c.pz = lerp(c.pz, cam.pz, k);
  glide('dist', fitDist() * c.zoom, 11, dt);
  const sh = shiftY(); ui.shift = lerp(ui.shift, sh, k);
  camera.setViewOffset(VW, VH, 0, -ui.shift - UNDER.t, VW, CH);
  const tgt = cam.focus ? new THREE.Vector3(cam.focus[0], 1, cam.focus[1]) : new THREE.Vector3(c.tx + c.px + haul.fx - haul.px, 2.2, 1.2 + c.pz + haul.fz - haul.pz); // focus 只给截图检查用
  leanUpdate(dt); const yw = c.yaw + lean.x * 0.15, pt = c.pitch - lean.y * 0.09;
  camera.position.set(tgt.x + Math.sin(yw) * Math.cos(pt) * c.dist, tgt.y + Math.sin(pt) * c.dist, tgt.z + Math.cos(yw) * Math.cos(pt) * c.dist);
  camera.lookAt(tgt);
  if (desk.vista) for (const b of blobs) b.material.color.copy(desk.vista.shade);
  blobs[0].material.opacity = lerp(blobs[0].material.opacity, nTurned > 0 ? 1 : 0, k); blobs[1].material.opacity = lerp(blobs[1].material.opacity, nTurned < N ? 1 : 0, k);
}
let turnT = null; // 上一次是不是竖着
function resize() {
  VW = innerWidth; VH = innerHeight; CH = VH + UNDER.t + UNDER.b; const w = VW, h = VH; quality.dpr = Math.min(quality.cap, dprFor()); renderer.setPixelRatio(quality.dpr); renderer.setSize(w, CH, false); camera.aspect = w / h;
  camera.fov = w / h < 0.8 ? 38 : 30; camera.updateProjectionMatrix(); rotHint(); measureUI();
  { const k = renderer.getPixelRatio(); desk.setEdge(UNDER.side || 0, VW * k, Math.min(150, VW * 0.3) * k); } // 折叠屏的 Safari 侧栏：桌面往那一边渐变成底色
  desk.arrange(VW / VH < 0.8, propLift(), C.CV === 5 ? seenX() : null); // 手机竖着看，东西摆在书的上面和下面
  SIG.pn = -1; // setSize 会清空画布，强制下一帧重画
  // 横竖换了：镜头当场到位，不再慢慢飘过去。系统的转屏动画只有零点几秒，它拍下的就是摆好的画面
  { const t = VW / VH < 0.8; if (turnT !== null && t !== turnT) { const c = cam.cur; cam.pitch = c.pitch = PITCH(); cam.yaw = c.yaw = cam.vyaw = cam.vpitch = cam.tilt = 0; cam.zoom = c.zoom = 1; cam.px = cam.pz = c.px = c.pz = 0; PITCH.last = PITCH(); ui.shift = shiftY(); c.dist = fitDist(); if (!pageFocus()) c.tx = cam.tx = nTurned === 0 ? shutX() : nTurned === N ? -shutX() : 0; updateCamera(0); if (C.CV === 5) budHome(); if (renderer.shadowMap) renderer.shadowMap.needsUpdate = true; } turnT = t; }
  if (glass) { glass.update(0, VW, CH, UNDER.t); draw(); } // 当场先补画一帧：自动调清晰度是在一帧画完之后，不补就会闪一下空白
}
// 手机竖着拿、书翻开时，提示横过来看；点一下就不再出现
let rotOff = false;
// 以前手机竖着拿时一次只看一页，看起来像被切开了，不像一本书。现在竖屏也两页一起看，书脊在中间；想看清字就两指放大
const pf = { side: -1, at: 0, auto: true, from: 0 };
const pageFocus = () => false;
function focusSide(sd) { if (pf.side !== sd) { pf.side = sd; pf.auto = false; sfx.flap({ size: 0.12, up: sd > 0 }); } }
function rotHint() { const el = $('#rot'); if (el) el.classList.toggle('show', !rotOff && VW / VH < 0.8 && nTurned > 0 && nTurned < N); }
$('#rot')?.addEventListener('click', () => { rotOff = true; rotHint(); });
addEventListener('resize', () => {
  measureSoon();
  if (innerWidth === VW && innerHeight === VH && CH === VH + UNDER.t + UNDER.b) return; // 大小没变（Safari 收放工具栏时会多发几次）：不清画布
  const p0 = PITCH.last; resize(); if (PITCH() !== p0 && Math.abs(cam.pitch - p0) < 0.02) cam.pitch = PITCH(); PITCH.last = PITCH(); });
PITCH.last = PITCH();

// ------------------------------------------------------------------ 交互
// 拖书、拖 Clawd、拖大图的时候，手指或鼠标会经过标题和提示：不让浏览器选中文字、拖走图片、缩放页面
for (const t of ['selectstart', 'dragstart', 'gesturestart']) document.addEventListener(t, (e) => e.preventDefault());
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function aim(e) { ndc.set(e.clientX / VW * 2 - 1, 1 - (e.clientY + UNDER.t) / CH * 2); ray.setFromCamera(ndc, camera); } // 屏幕上的点 → 射线
const pointers = new Map(); let dragState = null, pinch0 = null;
function pick(e) {
  aim(e);
  if (bud.g && bud.g.visible) for (const h of ray.intersectObjects([bud.front, bud.backM], false)) if (hitOpaque(bud, h.uv)) return { buddy: true, h };
  const objs = []; leaves.forEach((L) => L.visible && objs.push(...L.meshes)); pieces.forEach((p) => p.group.visible && objs.push(p.front, p.backM)); tabs.forEach((t) => t.g.visible && objs.push(t.m, t.mb));
  stuck.forEach((o) => o.m.visible && objs.push(o.m, o.mb)); if (ribbon) objs.push(ribbon.m); if (desk.propsVisible()) objs.push(...desk.clickable);
  if (ribbon && nearRibbonTail(e.clientX, e.clientY)) return { ribbon: true };
  objs.push(...tray.meshes(nTurned));
  for (const h of ray.intersectObjects(objs, false)) {
    const ud = h.object.userData;
    if (ud.loose) { if (tray.hit(ud.loose, h.uv)) return { loose: ud.loose, h }; continue; }
    if (ud.leaf && nTurned === SP.launch) { const b = liquid.at(h.point.x, h.point.z); if (b) return { drop: b, h }; }
    if (ud.piece) { if (hitOpaque(ud.piece, h.uv)) return { piece: ud.piece, h }; continue; }
    if (ud.stuck) { if (hitOpaque(ud.stuck, h.uv)) return { stuck: ud.stuck, h }; continue; }
    if (ud.ribbon) return { ribbon: true, h };
    if (ud.desk) { if (!h.object.visible || (ud.desk.kind === 'prop' && !props.hit(ud.desk, h.uv))) continue; return { desk: ud.desk, h }; }
    return { leaf: ud.leaf, tab: ud.tab, h };
  }
  return {};
}
function pointerAngle(e, L, z) {
  aim(e);
  const pl = new THREE.Plane(new THREE.Vector3(0, 0, 1), -z), q = new THREE.Vector3(); if (!ray.ray.intersectPlane(pl, q)) return null;
  const dx = q.x, dy = q.y - L.py; if (dx * dx + dy * dy < 1) return null; return clamp(Math.atan2(dy, dx), 0, PI);
}
// 页角：外缘 20% 宽、上下各 1/4 高的那块。鼠标停上去或者手指按住，那个角掀起来一点，能看到下一页
function cornerAt(hit) {
  const L = hit.leaf; if (!L || L.cover || hit.piece || hit.tab || !hit.h?.uv || (L.i !== nTurned && L.i !== nTurned - 1)) return null;
  const u = hit.h.uv.x, zr = 1 - 2 * hit.h.uv.y, k = sstep(0.8, 0.96, u) * sstep(0.45, 0.8, Math.abs(zr));
  return k > 0 ? { L, k, zr } : null;
}
// 手指落在书页这个平面上的哪一点
function pagePoint(e) {
  aim(e);
  const q = new THREE.Vector3(), y = nTurned < N ? leaves[nTurned].py : 0; return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -y), q);
}
function clearPeek() { for (const L of leaves) L.pkT = 0; }
function setPeek(c, k) { clearPeek(); if (c) { c.L.pkT = k; c.L.pz = c.zr >= 0 ? 1 : -1; if (!c.L.sheet.awake) c.L.sheet.wake(); } }
// 指针射线落在 z 这个竖直面上的哪一点
function planePoint(e, z) {
  aim(e);
  return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 0, 1), -z), new THREE.Vector3());
}
const foilPtr = { x: -1, y: -1 }; canvas.addEventListener('pointermove', (e) => { foilPtr.x = e.clientX; foilPtr.y = e.clientY; }); // 箔的反光跟着鼠标走
let hoverEv = null, peekNow = null;
canvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !pointers.size) hoverEv = { clientX: e.clientX, clientY: e.clientY }; });
// 指针落在书页平面上的哪个角：外缘 20% 宽、上下各 1/4 高。已经在掀的那个角，范围放宽一点，指针在边上不会一掀一落
function cornerAtPoint(e) {
  const q = pagePoint(e); if (!q || Math.abs(q.z) > D / 2 + 0.4) return null;
  const L = q.x > 0 ? leaves[nTurned] : leaves[nTurned - 1]; if (!L || L.cover || L.moving && L.goal === null) return null;
  const u = Math.abs(q.x) / W, zr = clamp(q.z / (D / 2), -1, 1), same = peekNow && peekNow.L === L && Math.sign(peekNow.zr) === Math.sign(zr);
  if (u > 1.05) return null; const k = same ? sstep(0.74, 0.9, u) * sstep(0.36, 0.7, Math.abs(zr)) : sstep(0.8, 0.96, u) * sstep(0.45, 0.8, Math.abs(zr));
  return k > 0 ? { L, k, zr } : null;
}
function hoverUpdate() {
  const e = hoverEv; if (!e || pointers.size) return; hoverEv = null;
  const hit = pick(e), c = hit.piece || hit.tab || hit.buddy || hit.stuck || hit.ribbon ? null : cornerAtPoint(e); peekNow = c; setPeek(c, c ? 0.35 + 0.65 * c.k : 0);
  canvas.style.cursor = c || hit.loose || hit.drop || props?.canCarry(hit.desk) ? 'grab' : hit.desk || hit.ribbon || hit.piece || hit.buddy || hit.tab || (hit.stuck && hit.stuck.hinge !== null && stuckExposed(hit.stuck)) ? 'pointer' : '';
}
canvas.addEventListener('pointerleave', () => { hoverEv = null; peekNow = null; if (!pointers.size) clearPeek(); });
canvas.addEventListener('pointerdown', (e) => {
  unlockAudio(); lastInput = tNow; canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (wh.L) swipeEnd(false);
  if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch0 = { d: Math.hypot(a.x - b.x, a.y - b.y), z: cam.zoom, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; if (dragState?.kind === 'page') releasePage(dragState); dragState = null; return; }
  const hit = pick(e);
  dragState = { kind: 'pending', x0: e.clientX, y0: e.clientY, t0: tNow, hit, lx: e.clientX, ly: e.clientY };
  { const c = cornerAt(hit); if (c) setPeek(c, 1); }
  if (hit.piece && hit.piece.spec.action === 'candle') blowHold = true;
  if (hit.piece?.spec.id === 'face') { lg.hold = true; lg.next = tNow + 0.45; }
});
canvas.addEventListener('pointermove', (e) => {
  if (!pointers.has(e.pointerId)) return; pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); lastInput = tNow;
  if (pinch0 && pointers.size === 2) { const [a, b] = [...pointers.values()]; const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; zoomBy(clamp(pinch0.z * pinch0.d / Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), 0.4, 1.5) / cam.zoom, { clientX: mx, clientY: my }); panBy(pinch0.x - mx, pinch0.y - my); pinch0.x = mx; pinch0.y = my; return; }
  const s = dragState; if (!s) return;
  const dx = e.clientX - s.x0, dy = e.clientY - s.y0;
  if (s.kind === 'pending' && Math.hypot(dx, dy) > (e.pointerType === 'mouse' ? 6 : 8)) {
    const L = s.hit.leaf, h = s.hit.h;
    if (L && !s.hit.piece && !s.hit.tab) {
      const local = L.group.worldToLocal(h.point.clone()); let sg = L.cover ? Math.hypot(local.x, local.y) : clamp(h.uv.x * L.width, 0.5, L.width);
      if (L.cover) sg = clamp(sg, 0.5, CW);
      if (sg > L.width * 0.25) {
        s.kind = 'page'; s.L = L; s.z = h.point.z; L.goal = null; L.hand = null; lift(L);
        if (L.cover) L.drag = { target: L.tb };
        else { const S = L.sheet, zr = clamp(1 - 2 * h.uv.y, -0.98, 0.98); S.wake(); S.point(sg, zr, _at); L.drag = { s: sg, zr, x: _at.x, y: _at.y, tx: _at.x, ty: _at.y, k: 0.6, dx: _at.x - h.point.x }; }
        clearPeek();
      }
    }
    if (s.hit.buddy) { s.kind = 'buddy'; buddyGrab(); }
    if (s.hit.loose) { s.kind = 'loose'; const q = pagePoint(e); if (q) tray.grab(s.hit.loose, q.x, q.z); }
    if (s.hit.drop) s.kind = 'drop';
    if (props?.canCarry(s.hit.desk) && bookOpen() && !Q.has('studio') && props.sheet.grab(s.hit.desk)) s.kind = 'carry';
    if (s.hit.piece?.spec.id === 'face') s.kind = 'tickle';
    if (s.kind === 'pending' && desk.vista && !Object.keys(s.hit).length) { const q = groundPoint(e); if (q && q.z > -23 && q.z < 44 && Math.abs(q.x) < 46) { s.kind = 'draw'; s.g = groundPoint({ clientX: s.x0, clientY: s.y0 }) || q; s.r = e.pointerType === 'mouse' ? 0.95 : 1.25; } } // 空地上划：留下痕迹
    if (s.kind === 'pending') { s.kind = e.pointerType === 'mouse' ? 'orbit' : cam.zoom < 0.95 ? 'pan' : 'swipe'; blowHold = false; clearPeek(); }
  }
  if (s.kind === 'page' && s.L.drag) {
    if (s.L.cover) { const a = pointerAngle(e, s.L, s.z); if (a !== null) s.L.drag.target = a; }
    else { const q = planePoint(e, s.z), d = s.L.drag; if (q) { pullTo(d, q.x + d.dx, q.y, s.L.sheet.root); const t = performance.now(); if (s.pt) d.vx = lerp(d.vx || 0, (d.tx - s.px) / Math.max(1, t - s.pt) * 1000, 0.5); s.pt = t; s.px = d.tx; } }
  }
  if (s.kind === 'haul') haulTo(e);
  if (s.kind === 'draw') { const q = groundPoint(e); if (q && q.z > -23.5) { desk.vista.stroke(s.g.x, s.g.z, q.x, q.z, s.r, 0.95); const d = Math.hypot(q.x - s.g.x, q.z - s.g.z); s.len = (s.len || 0) + d; if (s.len > 5) { s.len = 0; sfx.flap({ size: 0.1, up: false, pan: clamp(q.x / 40, -0.6, 0.6) }); } s.g = q; } cam.yaw -= (e.clientX - s.lx) * 0.0007; }
  if (s.kind === 'buddy') buddyDrag(e);
  if (s.kind === 'carry') { aim(e); const q = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -3), new THREE.Vector3()); if (q) props.sheet.drag(q.x + haul.px, 3, q.z + haul.pz - (e.pointerType === 'mouse' ? 0 : 1.6)); }
  if (s.kind === 'loose' || s.kind === 'drop') { const q = pagePoint(e); if (q) s.kind === 'loose' ? tray.drag(s.hit.loose, q.x, q.z) : liquid.drag(s.hit.drop, q.x, q.z); }
  if (s.kind === 'tickle') lg.next -= Math.hypot(e.clientX - s.lx, e.clientY - s.ly) * 0.006; // 挠得越快笑得越勤
  if (s.kind === 'pan') panBy(s.lx - e.clientX, s.ly - e.clientY);
  if (s.kind === 'swipe') {
    const mx = e.clientX - s.lx, t = performance.now(), dts = Math.max(8, t - (s.tm || t - 16)) / 1000; s.tm = t; s.vx = lerp(s.vx || 0, mx / dts, 0.35);
    if (s.dir === undefined && Math.hypot(dx, dy) > 14) s.dir = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    if (s.dir === 'x' && !s.done) { swipe(-mx * 1.1, true); clearTimeout(wh.timer); if (wh.L) s.started = true; else if (s.started) s.done = true; } // 一次只翻一张
    if (s.dir === 'y') cam.tilt = clamp(dy * 0.0011, -0.16, 0.16);
  }
  if (s.kind === 'orbit') {
    const mx = e.clientX - s.lx, my = e.clientY - s.ly, t = performance.now(), dts = Math.max(8, t - (s.tm || t - 16)) / 1000; s.tm = t;
    cam.yaw -= mx * 0.005; cam.pitch += my * 0.004;
    s.vy = lerp(s.vy || 0, -mx * 0.005 / dts, 0.35); s.vp = lerp(s.vp || 0, my * 0.004 / dts, 0.35); cam.vyaw = cam.vpitch = 0;
  }
  s.lx = e.clientX; s.ly = e.clientY; if (s.kind !== 'pending') canvas.style.cursor = 'grabbing';
});
function releasePage(s) {
  const L = s.L, d = L && L.drag; if (!d) return; L.drag = null;
  if (L.cover) { L.goal = L.tb + L.wb * 0.22 > HALF ? PI : 0; return; }
  L.goal = d.tx + clamp(d.vx || 0, -120, 120) * 0.12 < 0 ? PI : 0;
}
function endPointer(e) {
  if (!pointers.has(e.pointerId)) return; pointers.delete(e.pointerId); if (pointers.size < 2) pinch0 = null;
  blowHold = false; lg.hold = false; const s = dragState; dragState = null; if (e.pointerType !== 'mouse') clearPeek(); if (!s) return;
  if (s.kind === 'page') return releasePage(s);
  if (s.kind === 'swipe') { if (wh.L) { const fresh = performance.now() - (s.tm || 0) < 80, fling = fresh && Math.abs(s.vx || 0) > 600 && Math.sign(-(s.vx || 0)) === wh.dir; swipeEnd(fling); } return; }
  if (s.kind === 'pan') return;
  if (s.kind === 'haul') { haul.on = false; wantTilt(); return; }
  if (s.kind === 'draw') { wantTilt(); return; }
  if (s.kind === 'pending' && desk.vista && !Object.keys(s.hit).length) { const q = groundPoint(e); if (q && q.z > -23 && q.z < 44) { desk.vista.stroke(q.x, q.z, q.x, q.z, e.pointerType === 'mouse' ? 1.0 : 1.3, 0.9); sfx.flap({ size: 0.12, up: false }); } }
  if (s.kind === 'orbit') { const fresh = performance.now() - (s.tm || 0) < 60; cam.vyaw = fresh ? clamp(s.vy || 0, -1.2, 1.2) : 0; cam.vpitch = fresh ? clamp(s.vp || 0, -0.8, 0.8) : 0; return; }
  if (s.kind === 'buddy') return buddyRelease();
  if (s.kind === 'loose') return tray.release(s.hit.loose);
  if (s.kind === 'carry') { const t = props.sheet.cur.tgt, q = { x: t.x - haul.px, z: t.z - haul.pz }; return props.sheet.drop(s.hit.desk, bookOpen() && Math.abs(q.x) < W - 0.6 && Math.abs(q.z) < D / 2 - 0.6 ? pageSpot(q.x, q.z) : null); }
  if (s.kind === 'drop') return liquid.release(s.hit.drop);
  if (s.kind === 'pending' && tNow - s.t0 < 0.6) tap(s.hit);
}
if (C.CV === 5) { let lt = -9, lx = 0, ly = 0, dn = null; // 双击雪地、草地空处：回正
  canvas.addEventListener('pointerdown', (e) => { dn = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', (e) => { if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 8) { lt = -9; return; } const h = pick(e); if (h && Object.keys(h).some((k) => k !== 'desk' && h[k]) || (h && h.desk)) { lt = -9; return; } if (tNow - lt < 0.36 && Math.hypot(e.clientX - lx, e.clientY - ly) < 28) { lt = -9; $('#bar button[data-go="reset"]')?.click(); } else { lt = tNow; lx = e.clientX; ly = e.clientY; } });
}
canvas.addEventListener('pointerup', endPointer); canvas.addEventListener('pointercancel', endPointer);
// 放大缩小：朝指针的位置放大；放大以后画面可以移动，缩回来就自动居中
function zoomBy(f, e) {
  const z0 = cam.zoom; cam.zoom = clamp(z0 * f, 0.4, 1.5); lastInput = tNow;
  if (e && cam.zoom < z0) { const q = pagePoint(e); if (q) { const k = 1 - cam.zoom / z0; cam.px += (q.x - cam.tx - cam.px) * k; cam.pz += (q.z - 1.2 - cam.pz) * k; } }
  limitPan();
}
// 回正：书脊回到正中，正对着看，大小还原。点按钮、按 R、双击桌面空处、翻页，都会回到这里
function recenter() { cam.yaw = cam.vyaw = cam.vpitch = cam.tilt = 0; cam.pitch = PITCH(); cam.zoom = 1; cam.px = cam.pz = 0; }
function limitPan() { const k = clamp((0.97 - cam.zoom) / 0.4, 0, 1); cam.px = clamp(cam.px, -W * k, W * k); cam.pz = clamp(cam.pz, -D * 0.48 * k, D * 0.48 * k); }
function panBy(dx, dy) { const u = cam.cur.dist * 2 * Math.tan(camera.fov * PI / 360) / VH; cam.px += dx * u; cam.pz += dy * u / Math.max(0.35, Math.sin(cam.cur.pitch)); limitPan(); }
// 触控板：两指左右划，页跟着手指翻；两指捏合，放大缩小；两指上下滑，抬高放低视线；放大以后两指滑动就是移动画面。
// 鼠标滚轮：放大缩小。松手以后触控板还会送一段惯性，那一段不再翻下一页
const wh = { t: -1e4, mode: null, sx: 0, sy: 0, L: null, acc: 0, dir: 1, th0: 0, lock: false, prev: 0, timer: 0 };
function onWheel(e) {
  if (lb.classList.contains('open')) { e.preventDefault(); return; }
  if (EMBED && !e.ctrlKey && !wh.L && Math.abs(e.deltaY) > Math.abs(e.deltaX) * 1.2 && performance.now() - wh.t > 170) return; // 内嵌时竖着滚动交给外面的页面
  e.preventDefault(); lastInput = tNow;
  const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? VH : 1; let dx = e.deltaX * unit, dy = e.deltaY * unit;
  if (e.ctrlKey) return zoomBy(Math.exp(clamp(dy, -40, 40) * 0.011), e); // 触控板捏合，浏览器报的是 ctrl + 滚轮
  const pad = !!wh.L || Math.abs(dx) > Math.abs(dy) || e.deltaMode === 0 && (e.wheelDeltaY || e.wheelDeltaX ? Math.abs((e.wheelDeltaY || 0) + 3 * e.deltaY) < 2 && Math.abs((e.wheelDeltaX || 0) + 3 * e.deltaX) < 2 : !!dx || Math.abs(dy) < 40 || dy % 1 !== 0);
  if (!pad && !e.shiftKey) return zoomBy(Math.exp(clamp(dy, -160, 160) * 0.0013), e);
  if (e.shiftKey && !dx) { dx = dy; dy = 0; }
  const now = performance.now(); if (now - wh.t > 170) { wh.mode = null; wh.sx = wh.sy = 0; wh.lock = false; wh.acc = 0; } wh.t = now;
  if (cam.zoom < 0.84) { panBy(dx, dy); return; }
  if (!wh.mode) { wh.sx += dx; wh.sy += dy; if (Math.abs(wh.sx) + Math.abs(wh.sy) < 6) return; wh.mode = Math.abs(wh.sx) > Math.abs(wh.sy) ? 'page' : 'tilt'; if (wh.mode === 'page') dx = wh.sx; }
  if (wh.mode === 'tilt') { cam.tilt = clamp(cam.tilt + dy * 0.0012 * (1 - Math.abs(cam.tilt) / 0.24), -0.22, 0.22); return; } // 越往下越吃力，松手弹回
  const a = Math.abs(dx); if (wh.lock) { if (a > wh.prev * 1.4 + 10) { wh.lock = false; wh.acc = 0; } wh.prev = a; if (wh.lock) return; } wh.prev = a;
  swipe(dx);
}
function swipe(dx, touch = false) {
  wh.acc += dx;
  if (!wh.L) {
    if (Math.abs(wh.acc) < 5) return; const dir = wh.dir = wh.acc > 0 ? 1 : -1;
    if (pageFocus()) { stepPage(dir); wh.lock = true; return; }
    const L = dir > 0 ? leaves[nTurned] : leaves[nTurned - 1]; if (!L || (dragState && !touch)) { wh.lock = true; return; }
    wh.L = L; wh.from = nTurned; L.goal = null; L.hand = null; L.pkT = 0; lift(L);
    if (L.cover) { wh.th0 = L.tb; L.drag = { target: L.tb }; }
    else { L.sheet.wake(); wh.th0 = clamp(L.sheet.colAngle(NU), 0.02, PI - 0.02); L.sheet.point(GR, 0.5, _at); L.drag = { s: GR, zr: 0.5, x: _at.x, y: _at.y, tx: _at.x, ty: _at.y, k: 0.6 }; }
  }
  const L = wh.L, p = clamp(wh.acc * wh.dir / 330, 0, 1), th = lerp(wh.th0, wh.dir > 0 ? 2.25 : PI - 2.25, p); wh.p = p;
  if (L.cover) { if (L.drag) L.drag.target = th; } else if (L.drag) { L.drag.tx = GR * 0.985 * Math.cos(th); L.drag.ty = L.sheet.root + GR * 0.9 * Math.sin(th) + 0.05; }
  clearTimeout(wh.timer); if (p >= 1) swipeEnd(true); else wh.timer = setTimeout(() => swipeEnd(false), 120);
}
function swipeEnd(full) {
  const L = wh.L; clearTimeout(wh.timer); wh.L = null; wh.lock = true; wh.acc = 0; if (!L) return; L.drag = null;
  const go = full || wh.p > 0.24; L.goal = (go ? wh.dir > 0 : wh.dir < 0) ? PI : 0; if (L.cover && go) L.wb += wh.dir * 0.8;
}
addEventListener('wheel', onWheel, { passive: false });
// Safari 的触控板捏合和旋转走另一套事件。iPhone 上手指的捏合也会报，那边已经按触点算了，这里跳过
let gs = null;
document.addEventListener('gesturestart', (e) => { e.preventDefault(); gs = pointers.size ? null : { z: cam.zoom, y: cam.yaw }; });
document.addEventListener('gesturechange', (e) => { e.preventDefault(); if (!gs || pointers.size) return; zoomBy(clamp(gs.z / Math.max(0.05, e.scale), 0.4, 1.5) / cam.zoom, e); }); // 只缩放，不跟着两指旋转：书的方向固定
document.addEventListener('gestureend', (e) => { e.preventDefault(); gs = null; });
function stepPage(d) {
  if (pageFocus() && d > 0 && pf.side < 0) return focusSide(1);
  if (pageFocus() && d < 0 && pf.side > 0) return focusSide(-1);
  if (C.CV === 5) recenter(); if (d > 0) next(); else prev();
}
let autoTimer = null;
function setAutoFlip(on) {
  if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
  const btn = $('#cmAuto');
  if (on) {
    if (nTurned >= N) jumpTo(0);
    autoTimer = setInterval(() => {
      if (document.hidden) return;
      if (nTurned >= N) return setAutoFlip(false);
      stepPage(1);
    }, 5200);
  }
  btn?.classList.toggle('on', !!autoTimer);
}
function toggleFullscreen() {
  if (!document.documentElement.requestFullscreen) return;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else document.documentElement.requestFullscreen().catch(() => {});
}
document.addEventListener('fullscreenchange', () => {
  $('#cmFull')?.classList.toggle('on', !!document.fullscreenElement);
});

addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const tag = e.target?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  unlockAudio();
  if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); setAutoFlip(false); stepPage(1); }
  else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); setAutoFlip(false); stepPage(-1); }
  else if (e.key === 'Home') { e.preventDefault(); setAutoFlip(false); jumpTo(0); }
  else if (e.key === 'End') { e.preventDefault(); setAutoFlip(false); jumpTo(N); }
  else if (/^[0-8]$/.test(e.key)) { e.preventDefault(); setAutoFlip(false); jumpTo(Number(e.key)); }
  else if (e.key === 'm' || e.key === 'M') { $('#bar button[data-go="music"]')?.click(); }
  else if (e.key === 's' || e.key === 'S') { $('#bar button[data-go="sound"]')?.click(); }
  else if (e.key === 'r' || e.key === 'R') { $('#bar button[data-go="reset"]')?.click(); }
  else if (e.key === 'c' || e.key === 'C') { $('#bar button[data-go="clawd"]')?.click(); }
  else if (e.key === 'a' || e.key === 'A') { setAutoFlip(!autoTimer); }
  else if (e.key === 'f' || e.key === 'F') { toggleFullscreen(); }
  else if (e.key === 'Escape') { setAutoFlip(false); closeLightbox(); }
});
// ---- 从桌上拿一枚镭射贴纸贴进书里
let props = null, keepLasers = () => {};
const bookOpen = () => nTurned > 0 && nTurned < N && !pagesMoving(), LZ = 1.72 * 2.35; // LZ：贴到书上以后的大小，和 tray.addPlaced 里 scale 为 1 时一样
const _pp = new THREE.Vector3(), _pn = new THREE.Vector3();
function pageSpot(x, z) { const L = leaves[x >= 0 ? nTurned : nTurned - 1]; x = clamp(x, -W + 2.3, W - 2.3); z = clamp(z, -D / 2 + 2.3, D / 2 - 2.3); leafPoint(L, Math.abs(x), z / (L.depth / 2), _pp, _pn); return { x, y: _pp.y + (L.cover ? L.t / 2 : TH2) + 0.06, z, size: LZ }; }
// 这一页哪里最空：把左右两页的图缩小，看哪一块没有字和画；再避开立体件、别的贴纸、Clawd
const busyMap = new Map();
function pageBusy(n, right) {
  const key = n + (right ? 'r' : 'l'); if (busyMap.has(key)) return busyMap.get(key);
  const F = right ? leaves[n] : leaves[n - 1], im = F.meshes[(right ? 0 : 1) + (F.cover ? 1 : 0)].material.map?.image, w = 76, h = 104, out = new Float32Array(w * h); if (!im) return out;
  const c = C.cv(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data, L = (i) => d[i * 4] * 0.3 + d[i * 4 + 1] * 0.6 + d[i * 4 + 2] * 0.1;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; out[i] = Math.min(60, Math.abs(L(i + 1) - L(i - 1)) + Math.abs(L(i + w) - L(i - w))); }
  busyMap.set(key, out); return out;
}
function freeSpot() {
  if (!bookOpen()) { if (nTurned === 0 || nTurned === N) say(B.lang === 'en' ? 'Open the book first' : '先翻开书，再来贴', 2); return null; }
  if (Q.has('studio')) return null; let best = null, bs = 1e9; const n = nTurned;
  for (const side of [1, -1]) {
    const map = pageBusy(n, side > 0);
    for (let x = 2.6; x <= W - 2.4; x += 0.9) for (let z = -D / 2 + 2.4; z <= D / 2 - 2.4; z += 0.9) {
      const X = side * x, u = side > 0 ? x / W : 1 - x / W, cx = Math.round(u * 76), cy = Math.round((z + D / 2) / D * 104); let s = 0, k = 0;
      for (let j = -8; j <= 8; j += 2) for (let i = -8; i <= 8; i += 2) if (i * i + j * j <= 66) { const a = cx + i, b = cy + j; if (a > 0 && b > 0 && a < 76 && b < 104) { s += map[b * 76 + a]; k++; } }
      s = s / Math.max(1, k) + Math.random() * 0.4;
      for (const p of pieces) if (p.spread === n && p.group.visible) { const px = p.back ? p.spec.x - W : p.spec.x, pz = p.spec.z - D / 2, dx = Math.abs(X - px) - p.spec.wcm / 2 - 1.7, dz = z - pz; if (dx < 0 && dz < 2 && dz > -(p.spec.hcm || 6) * 0.9 - 1.5) s += 26; }
      for (const b of tray.bodies) if (b.spread === n && b.live && b.m.visible && Math.hypot(b.x - X, b.z - z) < b.r + 2.1) s += 40;
      if (Math.hypot(bud.p.x - X, bud.p.z - z) < 4.4) s += 40;
      if (s < bs) { bs = s; best = [X, z]; }
    }
  }
  return best && { ...pageSpot(best[0], best[1]), rot: (Math.random() - 0.5) * 0.5 };
}
function tap(hit) {
  if (hit.loose) { wantTilt(); return tray.poke(hit.loose); }
  if (hit.drop) { wantTilt(); tone(660 + Math.random() * 220, 0.12, 0.03); return liquid.poke(hit.drop); }
  if (hit.buddy) return buddyPoke();
  if (hit.tab) return jumpTo(hit.tab.spread);
  if (hit.ribbon) return ribbonTap();
  if (hit.desk?.id === 'lz') return props.sheet.tap(hit.desk);
  if (hit.desk?.id === 'sheet') { const it = props.slotAt(hit.h.point); if (it?.state === 'gone') return props.sheet.tap(it); }
  if (hit.desk) return desk.poke(hit.desk);
  if (hit.stuck) { if (stuckTap(hit.stuck)) return; hit = { leaf: hit.stuck.L }; }
  if (hit.piece) return pieceAction(hit.piece);
  if (hit.leaf && pageFocus()) { const L = hit.leaf; if (L.i === nTurned && pf.side < 0) return focusSide(1); if (L.i === nTurned - 1 && pf.side > 0) return focusSide(-1); }
  if (hit.leaf) { const L = hit.leaf; if (L.tb < HALF) { if (L.i === nTurned) next(); } else if (L.i === nTurned - 1) prev(); }
}

// ------------------------------------------------------------------ 各页的机关
// 第 1 章：像素屏幕
const scr = { c: C.cv(720, 405), t: 0, drawnT: -1, mode: 'chat', hold: 0, tex: null, mesh: null, stampDone: false };
scr.tex = new THREE.CanvasTexture(scr.c); scr.tex.colorSpace = THREE.SRGBColorSpace;
const LEAD = 5.2;
function screenUpdate(dt, active) {
  if (!active || !window.PIX) return;
  if (scr.mode === 'chat') scr.t = Math.min(scr.t + dt, LEAD - 0.05);
  else {
    const before = scr.t; scr.t += dt;
    if (before < LEAD && scr.t >= LEAD) { playBeat(); buddyReact('dance'); }
    if (before < LEAD + 3.2 && scr.t >= LEAD + 3.2) { const d = decals.stamp; d.target = 1; d.slam = 1; noiseBurst(0.12, 300, 90, 0.5); sfx.flap({ size: 0.9, up: false }); }
    if (scr.t > LEAD + 4.6) { scr.hold += dt; if (scr.hold > 1.4) { scr.mode = 'chat'; scr.t = LEAD - 0.05; scr.hold = 0; } scr.t = LEAD + 4.6; }
  }
  // 像素画每秒换 15 格就够（跳舞那段 30 格）；停在聊天那一帧以后不再画、不再上传
  const chat = scr.mode === 'chat', step = chat && scr.t >= LEAD - 0.05 ? -2 : Math.floor(scr.t * (chat ? 15 : 30)); if (step === scr.drawnT) return; scr.drawnT = step;
  const src = window.PIX.render(scr.t); if (scr.tex.image !== src) { scr.tex.dispose(); scr.tex.image = src; } scr.tex.needsUpdate = true;
}
// 第 3 章：蛋糕上的 8 根蜡烛。吹得越用力、越久，灭得越多
let blowHold = false;
const flame = { list: [], blow: 0, level: 0, light: null, smoke: [], mic: null, allOut: false, sn: 0 };
function flameTex() {
  const c = C.cv(64, 128), g = c.getContext('2d'), gr = g.createRadialGradient(32, 84, 2, 32, 74, 50);
  gr.addColorStop(0, 'rgba(255,255,235,1)'); gr.addColorStop(0.25, 'rgba(255,214,120,0.95)'); gr.addColorStop(0.6, 'rgba(255,140,60,0.45)'); gr.addColorStop(1, 'rgba(255,120,40,0)');
  g.fillStyle = gr; g.beginPath(); g.moveTo(32, 4); g.bezierCurveTo(52, 50, 60, 80, 32, 124); g.bezierCurveTo(4, 80, 12, 50, 32, 4); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function smokeTex() { const c = C.cv(64, 64), g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(200,195,190,0.5)'); gr.addColorStop(1, 'rgba(200,195,190,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }
function flameInit(p) {
  const tex = flameTex(), cw = p.spec.wcm - p.spec.padcm * 2;
  p.spec.wicks.forEach(([fx, fy], i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    s.center.set(0.5, 0.06); s.position.set((fx - 0.5) * cw, p.hC * (1 - fy) - 0.04, 0.06); p.hinge.add(s);
    flame.list.push({ s, on: true, k: 0.25 + (i * 0.37) % 1.2 + Math.random() * 0.15, ph: Math.random() * 6 });
  });
  { const c = C.cv(128, 128), g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 2, 64, 64, 62); gr.addColorStop(0, 'rgba(255,170,90,1)'); gr.addColorStop(0.45, 'rgba(255,150,70,0.4)'); gr.addColorStop(1, 'rgba(255,140,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: 0 });
    flame.glow = new THREE.Mesh(new THREE.PlaneGeometry(30, 24).rotateX(-HALF), m); flame.glow.position.set(0, 0.12, 1); flame.glow.renderOrder = 3; p.group.add(flame.glow);
    flame.halo = new THREE.Mesh(new THREE.PlaneGeometry(20, 12), m); flame.halo.position.set(0, p.hC * 0.95, -0.2); flame.halo.renderOrder = 3; p.hinge.add(flame.halo); }
  const sm = new THREE.SpriteMaterial({ map: smokeTex(), depthWrite: false, transparent: true });
  for (let i = 0; i < 30; i++) { const s = new THREE.Sprite(sm.clone()); s.visible = false; root.add(s); flame.smoke.push({ s, life: 0, v: new THREE.Vector3() }); }
}
// 开麦克风，返回开没开成。离开蜡烛这页就关掉，手机状态栏的麦克风标记也会消失
let micWait = null;
function micOn() { if (flame.mic) return Promise.resolve(true); return micWait || (micWait = micAsk().finally(() => { micWait = null; $('#mic').classList.remove('wait'); })); }
async function micAsk() {
  $('#mic').textContent = tx('在等你点允许…', 'Waiting for permission…'); $('#mic').classList.add('wait');
  try {
    audioMode('play-and-record');
    const ctx = sfx.unlock(), st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false } });
    if (nTurned !== SP.wish) { st.getTracks().forEach((t) => t.stop()); audioMode('playback'); return false; }
    const an = ctx.createAnalyser(); an.fftSize = 1024; const src = ctx.createMediaStreamSource(st); src.connect(an); flame.mic = { an, buf: new Float32Array(1024), st, src };
    $('#mic').textContent = tx('对着麦克风吹', 'Blow into the mic'); $('#mic').classList.add('on'); music.duck(0); return true;
  } catch (e) { audioMode('playback'); $('#mic').textContent = tx('麦克风开不了，按住蛋糕也行', 'No mic? Hold the cake instead'); return false; }
}
function micOff() {
  if (flame.mic) { flame.mic.st.getTracks().forEach((t) => t.stop()); flame.mic.src.disconnect(); flame.mic = null; audioMode('playback'); music.duck(1); }
  $('#mic').textContent = tx('开麦克风吹', 'Blow with mic'); $('#mic').classList.remove('on');
}
function relight() {
  flame.allOut = false; flame.blow = 0; decals.wished.target = 0;
  flame.list.forEach((f, i) => setTimeout(() => { f.on = true; }, i * 90));
}
function flameUpdate(dt, active) {
  const p = pieceById.cake; if (!flame.list.length) return;
  let strength = blowHold ? 0.9 : 0;
  if (flame.mic && active) { flame.mic.an.getFloatTimeDomainData(flame.mic.buf); let s = 0; for (const v of flame.mic.buf) s += v * v; strength = Math.max(strength, clamp((Math.sqrt(s / flame.mic.buf.length) - 0.05) * 14, 0, 2.4)); }
  flame.level = lerp(flame.level, strength, 1 - Math.exp(-dt * 10));
  const lit = flame.list.filter((f) => f.on);
  if (lit.length && flame.level > 0.05 && active) {
    flame.blow += dt * flame.level;
    for (const f of lit) if (flame.blow > f.k) { f.on = false; puffSmoke(f); noiseBurst(0.22, 1600, 500, 0.1); }
  } else flame.blow = Math.max(0, flame.blow - dt * 0.35);
  // 许愿页的人：按住蛋糕（或对着麦克风吹）时闭眼，吹灭后笑，被点到时挥手
  const ws = pieceById.wisher; if (ws && ws.poseTex) { const T = ws.poseTex, k = tNow < (ws.waveUntil || 0) ? 'wave' : flame.allOut ? 'happy' : (blowHold || flame.level > 0.12) && active ? 'wish' : 'stand', m = T[k] || T.stand; if (ws.front.material.map !== m) ws.front.material.map = m; }
  if (!flame.allOut && flame.list.every((f) => !f.on)) { flame.allOut = true; noiseBurst(0.45, 1800, 400, 0.2); setTimeout(() => { decals.wished.target = 1; }, 900); buddyReact('blown'); }
  const tt = tNow, on = p.u > 0.8 && active, lv = Math.min(1, flame.level); let n = 0;
  for (const f of flame.list) {
    const vis = f.on && on; f.s.visible = vis; if (!vis) continue; n++;
    const fl = 1 + 0.08 * Math.sin(tt * 23 + f.ph) + 0.05 * Math.sin(tt * 37 + f.ph * 2);
    f.s.scale.set(0.46 * (1 - 0.3 * lv), 1.0 * fl * (1 - 0.4 * lv), 1); f.s.material.rotation = -0.8 * lv + 0.05 * Math.sin(tt * 9 + f.ph);
  }
  flame.glow.material.opacity = on ? 0.034 * n * (1 - 0.4 * lv) * (1 + 0.06 * Math.sin(tt * 11)) : 0; flame.glow.visible = flame.halo.visible = flame.glow.material.opacity > 0.003;
  for (const m of flame.smoke) { if (m.life <= 0) { m.s.visible = false; continue; } m.life -= dt; m.s.visible = true; m.s.position.addScaledVector(m.v, dt); m.v.x += Math.sin(tt * 2 + m.v.z * 10) * dt * 0.8; const k = 1 - m.life / 2.6; m.s.scale.setScalar(0.4 + k * 2.0); m.s.material.opacity = 0.5 * (1 - k); }
}
function puffSmoke(f) {
  f.s.updateMatrixWorld(true); const o = f.s.getWorldPosition(new THREE.Vector3()); o.y += 0.2;
  for (let i = 0; i < 3; i++) { const m = flame.smoke[flame.sn++ % flame.smoke.length]; m.life = 1.6 + Math.random() * 0.8; m.s.position.copy(o); m.v.set((Math.random() - 0.5) * 0.5, 1.4 + Math.random() * 1.2, (Math.random() - 0.5) * 0.5); }
}
// 第 5 章：彩纸
const CONF = 200, conf = [], confMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.55, 0.34), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), CONF);
confMesh.castShadow = true; confMesh.count = CONF; root.add(confMesh); confMesh.frustumCulled = false;
const confCol = ['#f29bb0', '#ffd36a', '#9fd3ff', '#a9d8c0', '#d8402e', '#f4a37a', '#ffffff'];
for (let i = 0; i < CONF; i++) { conf.push({ p: new THREE.Vector3(0, -50, 0), v: new THREE.Vector3(), r: new THREE.Euler(), w: new THREE.Vector3(), rest: true, alive: false }); confMesh.setColorAt(i, new THREE.Color(confCol[i % confCol.length])); }
let confNext = 0; const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1);
function burst(p, n = 60, hf = 0.75) {
  p.hinge.updateMatrixWorld(true); const o = p.hinge.localToWorld(new THREE.Vector3(0, p.hC * hf, 0.3));
  for (let k = 0; k < n; k++) { const c = conf[confNext++ % CONF], a = Math.random() * PI * 2, sp = 6 + Math.random() * 14; c.p.copy(o); c.v.set(Math.cos(a) * sp * 0.6, 8 + Math.random() * 16, Math.sin(a) * sp * 0.45 + 3); c.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); c.w.set((Math.random() - 0.5) * 18, (Math.random() - 0.5) * 18, (Math.random() - 0.5) * 18); c.rest = false; c.alive = true; }
  noiseBurst(0.18, 2600, 900, 0.18);
}
// 只有真在动的彩纸才更新位置：落定的彩纸每帧重写一遍，会让画面和影子每帧都重画（以前结尾页一直在重画就是这个）
function confUpdate(dt, active) {
  let any = false, moved = false;
  for (let i = 0; i < CONF; i++) {
    const c = conf[i]; if (!c.alive) { if (c.shown !== false) { _m.makeScale(0, 0, 0); confMesh.setMatrixAt(i, _m); c.shown = false; moved = true; } continue; } any = true;
    if (!active) { c.alive = false; continue; }
    if (c.rest && c.shown === true) continue;
    if (!c.rest) {
      c.v.y -= 38 * dt; c.v.multiplyScalar(Math.exp(-dt * 2.6)); c.v.x += Math.sin(tNow * 5 + i) * 10 * dt; c.v.z += Math.cos(tNow * 4 + i * 1.7) * 6 * dt;
      c.p.addScaledVector(c.v, dt); c.r.x += c.w.x * dt; c.r.y += c.w.y * dt; c.r.z += c.w.z * dt;
      const onBook = Math.abs(c.p.x) < W && Math.abs(c.p.z) < D / 2, floor = onBook ? surfaceY(c.p.x, c.p.z) + 0.02 : 0.02;
      if (c.p.y < floor) { c.p.y = floor + Math.random() * 0.02; c.rest = true; c.r.set(-HALF, 0, Math.random() * 6); }
    }
    _q.setFromEuler(c.r); _m.compose(c.p, _q, _s); confMesh.setMatrixAt(i, _m); c.shown = true; moved = true;
  }
  if (moved) confMesh.instanceMatrix.needsUpdate = true; confMesh.visible = any;
}
function popBalloon(p) {
  burst(p, 46, 0.78); p.gone = true; p.goneUntil = tNow + 2.8; p.u = 0; p.v = 0;
  noiseBurst(0.07, 3200, 900, 0.9); buddyReact('pop');
}
function pieceAction(p) {
  const a = p.spec.action;
  if (a === 'laugh') return laughNow(3 + (Math.random() * 3 | 0), p);
  if (a === 'slide') { p.wobv += 1.6; return nextSlide(); }
  p.wobv += (Math.random() < 0.5 ? -1 : 1) * 2.4;
  if (a === 'beat') { if (scr.mode === 'chat') { scr.mode = 'beat'; scr.t = Math.max(scr.t, LEAD - 0.4); scr.hold = 0; } return; }
  if (a === 'photo') return openLightbox();
  if (a === 'phone') return openPhoneShot(p);
  if (a === 'wave') { p.waveUntil = tNow + 1.6; foley.play('triangle', { gain: 0.6, rate: 0.75 }); return; }
  if (a === 'candle') { if (flame.list.some((f) => !f.on)) relight(); return; }
  if (a === 'burst') { burst(p); buddyReact('burst'); return; }
  if (a === 'pop') return popBalloon(p);
  if (a === 'jingle') { [0.75, 1, 0.84].forEach((r, i) => setTimeout(() => foley.play('triangle', { rate: r }), i * 95)); return; }
  if (!a) { if (p.spread === nTurned) { if (p.back) prev(); else next(); } }
}

// 笑点：戳一下笑一声，按住或者来回挠会一直笑。每笑一个「哈」，就有一个「哈」字掉出来
const lg = { hold: false, next: 0, until: 0, n: 0, from: null }, _o = new THREE.Vector3();
function laughNow(k = 4, p = pieceById.face) {
  if (p.spread !== nTurned) return; const face = p.spec.id === 'face';
  lg.n++; if (face) lg.until = tNow + k * 0.16 + 0.12; p.wobv += (lg.n % 2 ? 1 : -1) * 2.6;
  if (!muted) laugh(sfx.ctx, sfx.ctx?.destination, k, 0.9 + Math.random() * 0.35, 1.5);
  music.duck(0.4); clearTimeout(lg.dk); lg.dk = setTimeout(() => music.duck(1), 1400);
  for (let i = 0; i < k; i++) setTimeout(() => {
    if (nTurned !== p.spread) return; p.hinge.updateMatrixWorld(true); _o.set((Math.random() - 0.5) * 2, p.hC * (face ? 0.32 : 0.8), 0.4); p.hinge.localToWorld(_o);
    tray.spawn(p.spread, _o.x, Math.max(0.5, _o.y - 1), _o.z, (Math.random() - 0.5) * 30, 13 + Math.random() * 9, 5 + Math.random() * 12);
  }, i * 160);
  buddyReact('laugh');
  if (nTurned === SP.laugh) $('#hint').textContent = lg.n >= 20 ? C.COPY.laughs.twenty : lg.n >= 10 ? C.COPY.laughs.ten : C.COPY.laughs.one(lg.n);
}
function laughUpdate() {
  const p = pieceById.face; if (lg.hold && tNow > lg.next && nTurned === SP.laugh) { lg.next = tNow + 0.95; laughNow(5); }
  const open = tNow < lg.until && (lg.until - tNow) % 0.16 > 0.05, m = open ? p.texB : p.texA; if (p.front.material.map !== m) p.front.material.map = m;
  if (tNow < lg.until) p.hinge.position.y += Math.abs(Math.sin(tNow * 20)) * 0.25;
}
// 发布会：主讲人翻幻灯片
const kn = { c: C.cv(960, 540), i: 0, t: 1, tex: null, hop: -1, spin: false };
kn.tex = new THREE.CanvasTexture(kn.c); kn.tex.colorSpace = THREE.SRGBColorSpace; kn.tex.anisotropy = MAXANI;
function drawSlide(g, i) {
  const [big, small] = C.COPY.slides[i], w = 960, h = 540, last = i === C.COPY.slides.length - 1, F = '-apple-system, "SF Pro Display", "PingFang SC", "Helvetica Neue", "Noto Sans CJK SC", sans-serif';
  const bg = g.createRadialGradient(w / 2, h * 0.35, 20, w / 2, h * 0.45, w * 0.75); bg.addColorStop(0, '#2c2c33'); bg.addColorStop(1, '#050506'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const hot = i === 2 || last, only = /^Only /.test(big), wt = only ? 600 : 700;
  let size = hot ? 190 : only ? 112 : 100; g.font = `${wt} ${size}px ${F}`; while (g.measureText(big).width > w - 90) { size -= 4; g.font = `${wt} ${size}px ${F}`; }
  const y = h / 2 + size * 0.34 - (small ? 34 : 0);
  if (hot) { const gr = g.createLinearGradient(w * 0.15, 0, w * 0.85, 0); ['#61bb46', '#fdb827', '#f5821f', '#e03a3e', '#963d97', '#009ddc'].forEach((c, k) => gr.addColorStop(k / 5, c)); g.fillStyle = gr; }
  else if (only) { const gr = g.createLinearGradient(0, y - size, 0, y + size * 0.2); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#a4a4ae'); g.fillStyle = gr; g.shadowColor = 'rgba(255,255,255,0.3)'; g.shadowBlur = 30; }
  else g.fillStyle = '#f5f5f7';
  g.fillText(big, w / 2, y); g.shadowBlur = 0; g.shadowColor = 'transparent'; if (small) { g.font = `500 46px ${F}`; g.fillStyle = '#a1a1a6'; g.fillText(small, w / 2, y + 92); }
}
function keynoteDraw() {
  const g = kn.c.getContext('2d'), k = 1 - Math.pow(1 - kn.t, 3); g.setTransform(1, 0, 0, 1, 0, 0);
  if (kn.t < 1) { g.save(); g.translate(-960 * k, 0); drawSlide(g, kn.prev); g.translate(960, 0); drawSlide(g, kn.i); g.restore(); } else drawSlide(g, kn.i);
  kn.tex.needsUpdate = true;
}
function nextSlide() {
  if (kn.t < 0.6) return; kn.prev = kn.i; kn.i = (kn.i + 1) % C.COPY.slides.length; kn.t = 0; pieceById.presenter.wobv += 2.2; noiseBurst(0.16, 900, 2400, 0.06);
  const only = /^Only /.test(C.COPY.slides[kn.i][0]); kn.hop = 0; kn.spin = only;
  if (kn.i === C.COPY.slides.length - 1) setTimeout(() => { burst(pieceById.keynote, 80, 0.9); buddyReact('love'); }, 450);
  else if (only) { onlySound(); setTimeout(() => buddyReact('only'), 1250); }
  else buddyReact('slide');
}
// 主讲人：每翻一张原地跳一下；到「Only …」那张，跳起来转一圈（转的时候背后的支架先收起来）
function keynoteUpdate(dt) {
  if (kn.t < 1) { kn.t = Math.min(1, kn.t + dt / 0.5); keynoteDraw(); }
  const p = pieceById.presenter; if (!(kn.hop >= 0) || !p.group.visible) return;
  kn.hop += dt; const T = kn.spin ? 1.0 : 0.34, k = Math.min(1, kn.hop / T), e = k * k * (3 - 2 * k);
  p.hinge.position.y += (kn.spin ? 1.5 : 0.6) * Math.sin(PI * k); p.hinge.rotation.y = kn.spin ? 2 * PI * e : 0;
  if (kn.spin) for (const st of p.struts) st.m.visible = false;
  if (k >= 1) { kn.hop = -1; p.hinge.rotation.y = 0; p.wobv += kn.spin ? 2 : 0.8; sfx.flap({ size: kn.spin ? 0.26 : 0.16, up: false }); }
}
// 「Only …」那一张的声音：低低的一下，接着一串亮的和弦慢慢散开。全是现合成的，没用任何录音
function onlySound() {
  const ctx = sfx.ctx; if (!ctx || muted) return; const t0 = ctx.currentTime;
  for (const [f0, f1, gv] of [[72, 42, 0.3], [144, 84, 0.07]]) { // 低音，第二个音高一个八度，手机喇叭也听得到
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + 0.7);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(gv, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.3); o.connect(g); g.connect(ctx.destination); o.start(t0); o.stop(t0 + 1.4);
  }
  noiseBurst(0.55, 260, 2200, 0.06);
  [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568].forEach((f, i) => { // C 大三和弦，一个音一个音铺开；每个音两个振荡器，差一点点，听起来是亮的
    const t = t0 + 0.14 + i * 0.05;
    for (const det of [-4, 4]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f; o.detune.value = det;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.013, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4); o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 2.5); }
  });
  music.duck(0.3); clearTimeout(onlySound.dk); onlySound.dk = setTimeout(() => music.duck(1), 2600);
}
// 发布会：水珠碰到 Clawd 或者主讲人的脚，会弹开。Clawd 跳一下、说一句；主讲人晃一下
let dropHit = -9, dropSaid = -9, presHit = -9;
function liquidTouch() {
  if (nTurned !== SP.launch || !liquid.isOn() || !bud.g) return;
  const P = bud.p, cx = P.x + W, cz = P.z + D / 2, onPage = decorState.mascot && Math.abs(P.x) < W && Math.abs(P.z) < D / 2 && P.y - surfaceY(P.x, P.z) < 1.2;
  const ck = pieceById.presenter, kx = W + ck.spec.x, kz = ck.spec.z, kw = ck.spec.wcm * 0.3;
  for (const b of liquid.drops) {
    if (b.wait > 0 || b.out || b.r < 0.5) continue;
    if (onPage) { // Clawd 的脚是横着的一条，按椭圆算
      const dx = b.x - cx, dz = b.z - cz, ex = Math.max(0, Math.abs(dx) - bud.hw * 0.75), d = Math.hypot(ex, dz), R = b.r * 0.9;
      if (d < R) {
        let nx = ex * Math.sign(dx), nz = dz; const l = Math.hypot(nx, nz); if (l < 1e-3) { nx = Math.sign(dx) || 1; nz = 0; } else { nx /= l; nz /= l; }
        if (!b.held) { b.x += nx * (R - d); b.z += nz * (R - d); b.vx = nx * 13 + b.vx * 0.2; b.vz = nz * 13 + b.vz * 0.2; }
        if (tNow - dropHit > 0.9) {
          dropHit = tNow; b.puff = 0.22; foley.play('land', { gain: 0.6, rate: 1.2 });
          if (bud.state === 'ground' && !bud.task && !bud.dodge) { jump(12, 'wow', 0.8); if (tNow - dropSaid > 5) { dropSaid = tNow; say(line('drop'), 1.8); } }
        }
      }
    }
    if (ck.group.visible && ck.u > 0.6) { // 主讲人的脚：卡片底边前面一条
      const dx = b.x - kx, dz = b.z - kz;
      if (Math.abs(dx) < kw + b.r * 0.4 && dz > -0.4 && dz < b.r * 0.85) {
        if (!b.held) { b.z = kz + b.r * 0.85; b.vz = Math.abs(b.vz) * 0.4 + 4; b.vx += Math.sign(dx || 1) * 3; }
        if (tNow - presHit > 0.7) { presHit = tNow; ck.wobv += (dx > 0 ? -1 : 1) * 1.8; b.puff = 0.16; foley.play('land', { gain: 0.6 }); }
      }
    }
  }
}
// 每个跨页放哪段音乐；生日那页先放八音盒，再放完整的那段
let finaleAt = -1;
function sceneUpdate() {
  if (nTurned !== SP.finale) { if (finaleAt >= 0) { finaleAt = -1; music.stopTune(); } } else if (finaleAt < 0 && spreadPhi(SP.finale) > 0.9 * PI) finaleAt = tNow; else if (finaleAt > 0 && tNow - finaleAt > 1.1 && music.g) {
    finaleAt = 0;
    // 内容里写了曲子就放那首；没写就按主题、再按场合选。网址上临时换成圣诞、新年主题时，纪念日曲也跟着换（工坊里不换，那里有单独的选项）
    const th = Q.get('theme') || B.theme, fest = th === 'christmas' || th === 'newyear' ? th : null;
    let tn = B.pages.finale.tune;
    if (tn === undefined) tn = fest || (B.kind === 'birthday' ? 'birthday' : 'anniversary');
    else if (tn === 'anniversary' && Q.get('theme') && fest && !Q.has('studio')) tn = fest;
    if (tn) music.playTune(tn);
  }
}
// 手机：第一次戳贴纸或水珠时，问系统要方向权限，之后歪手机贴纸会跟着滑
function wantTilt() { if (touch && !tilt.on) askTilt(); }
let tray, liquid, scrap;

// ------------------------------------------------------------------ 立体件随开合立起
const pieceById = {}; let burstDone = false, foldPairs = null;
function spreadPhi(s) { if (s <= 0 || s >= N) return 0; return leaves[s - 1].tb - leaves[s].tb; }
function updatePieces(dt) {
  const popKey = {};
  for (let s = 1; s < N; s++) { const phi = spreadPhi(s), r = reveal[s]; if (phi > 0.16 * PI) r.value = Math.min(1, r.value + dt / 0.75); }
  [1, N - 1].forEach((s, i) => { edgeReveal[i].value = spreadPhi(s) > 0.06 * PI ? reveal[s].value : 1; });
  for (const p of pieces) {
    const phi = spreadPhi(p.spread), d = p.spec.delay || 0;
    let ut = sstep(0.47 * PI + d * 0.25 * PI, 0.88 * PI + d * 0.08 * PI, phi) * sstep(0, 0.6, reveal[p.spread].value + 0.25);
    if (!p.trig) ut = 0;
    if (p.gone) { ut = 0; p.u = 0; p.v = 0; if (tNow > p.goneUntil) p.gone = false; }
    const acc = 190 * (ut - p.u) - 15 * p.v; p.v += acc * dt; p.u += p.v * dt;
    p.wobv += (-70 * p.wob - 5 * p.wobv) * dt; p.wob += p.wobv * dt;
    if (p.u < 0) { p.u = 0; p.v = Math.max(0, p.v); }
    if (p.u > 0.5 && !p.popped) { p.popped = true; if (!popKey[p.spread] && phi > 0.4 * PI) { popKey[p.spread] = 1; sfx.flap({ size: 0.3, up: true, key: 'pop' + p.spread }); } }
    if (p.u < 0.2) p.popped = false;
    p.group.visible = p.leaf.visible && p.u > 0.01 && phi > 0.03 && !p.gone;
    if (C.CV !== 5 && p.group.visible) p.place();
  }
  if (C.CV === 5) { // 一前一后两张卡片：前面那张不能比后面那张先倒，不然会从它身上穿过去
    foldPairs ??= pieces.flatMap((f) => pieces.filter((q) => q !== f && q.spec.face === f.spec.face && q.spec.z < f.spec.z && f.spec.z - q.spec.z < f.hC + 0.6 && Math.abs(q.spec.x - f.spec.x) < (q.spec.wcm + f.spec.wcm) / 2).map((q) => [f, q])).sort((a, b) => a[1].spec.z - b[1].spec.z);
    for (const [f, q] of foldPairs) if (f.trig && q.trig && !f.gone && !q.gone && f.u < q.u) { f.u = q.u; f.v = Math.max(f.v, q.v); }
    for (const p of pieces) { p.group.visible = p.leaf.visible && p.u > 0.01 && spreadPhi(p.spread) > 0.03 && !p.gone; if (p.group.visible) p.place(); }
  }
  for (const k in decals) { const o = decals[k]; o.a = lerp(o.a, o.target * sstep(0.5 * PI, 0.9 * PI, spreadPhi(spreadOfFace(o.face))), 1 - Math.exp(-dt * (o.slam > 0 ? 30 : 4))); o.slam = Math.max(0, o.slam - dt * 6); placeDecal(o); }
  const phiE = spreadPhi(N - 1); if (phiE > 0.85 * PI && !burstDone) { burstDone = true; setTimeout(() => { burst(pieceById.gift, 70); buddyReact('burst'); }, 450); setTimeout(showReply, 2600); } if (phiE < 0.2 * PI) burstDone = false;
  for (const t of tabs) {
    const tz = 2.6 + (t.leaf - 2) * 3.7, L = leaves[t.leaf], c = L.at(L.cover ? CW - 0.2 : L.width, (tz - D / 2) / (D / 2));
    t.g.visible = true; t.g.position.set(c.x, c.y, c.z); t.g.rotation.set(0, 0, c.a);
  }
}

// ------------------------------------------------------------------ 界面
// 页码换的时候，数字往翻页的方向滚一下
function rollCount(n) {
  const el = $('#cn'), old = +el.textContent; el.textContent = n; if (old === n || !el.animate) return;
  el.animate([{ transform: `translateY(${n > old ? 70 : -70}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 280, easing: 'cubic-bezier(.2,.9,.3,1)' });
}
let moodN = 0;
// 读屏软件看不到画布里的字：翻到哪页，就把那页的标题和文字念出来
canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', B.bookName);
const aloud = Object.assign(document.createElement('div'), { id: 'aloud', className: 'sr' }); aloud.setAttribute('aria-live', 'polite'); document.body.append(aloud); let aloudT = 0;
const reply = Q.has('bake') ? null : setupReply($('#hintrow'), { onToggle: (on) => { lastInput = tNow; document.body.classList.toggle('replying', on); } });
const showReply = () => { if (reply) reply.btn.style.display = nTurned === N || (nTurned === SP.finale && burstDone) ? '' : 'none'; }; // 封底，或者拆完礼物以后
function onSpread(n) {
  if (goalN >= 0 && n !== goalN && pagesMoving()) { passed = true; return; } passed = false;
  if (C.CV === 5) { if (!(dragState && dragState.kind === 'orbit')) recenter(); setTimeout(() => { measureUI(); desk.arrange(VW / VH < 0.8, propLift(), C.CV === 5 ? seenX() : null); }, 80); } // 怎么翻的都回正；提示换了字，重新量一次
  clearTimeout(aloudT); aloudT = setTimeout(() => { aloud.textContent = [C.SPREADS[n].title, ...spreadText(B, n), C.SPREADS[n].hint].join(tx('。', '. ')); }, 700); showReply();
  const sp = C.SPREADS[n]; $('#no').textContent = sp.no; $('#title').textContent = sp.title; $('#hint').textContent = sp.hint;
  rollCount(n); $('#brand').style.visibility = n === 0 ? 'hidden' : ''; $('#mic').style.display = n === SP.wish ? '' : 'none';
  document.querySelectorAll('#bar [data-go="prev"], #bar [data-go="next"]').forEach((b) => b.classList.toggle('off', (b.dataset.go === 'prev' && n === 0) || (b.dataset.go === 'next' && n === N))); // 只管翻到头的箭头；音乐、声音的开关不能被翻页清掉
  if (n !== SP.screen) { scr.mode = 'chat'; scr.t = 0; decals.stamp.target = 0; }
  if (n !== SP.wish) micOff();
  // 底部的玻璃控件每个跨页换一套（样式在 index.html 里按 data-sp 区分），换的时候弹一下
  const key = Object.keys(SP).find((k) => SP[k] === n) || 'cover', bd = document.body;
  if (bd.dataset.sp !== key) { bd.dataset.sp = key; bd.classList.remove('swap'); requestAnimationFrame(() => bd.classList.add('swap')); }
  if (window.__lens && !bd.classList.contains('lens') && !(glass && glass.isOn())) window.__lens(); // 用了 WebGL 玻璃就不需要 CSS 的折射图
  bd.classList.toggle('liquid', n === SP.launch);
  music.set(n === SP.launch || n === SP.finale ? 'full' : 'soft'); music.duck(1);
  if (!Q.has('onescene')) desk.mood(n, n >= moodN ? 1 : -1); moodN = n; // 每页换一套景：桌面色调、光、彩旗
  if (n !== SP.laugh) lg.n = 0; if (n === SP.launch && kn.i) { kn.i = 0; kn.t = 1; keynoteDraw(); }
  buddyOnSpread(n); pageMem?.apply(n); rotHint(); if (C.CV !== 5) measureUI(); // 风景版在上面 80 毫秒后量：字刚换完就量，浏览器要当场重排一次，翻页的第一帧会顿
  pf.side = n >= pf.from ? -1 : 1; pf.auto = n > pf.from; pf.at = tNow; pf.from = n; // 往后翻先看左页，往回翻先看右页
  if (parent !== window) try { parent.postMessage({ type: 'spread', n }, '*'); } catch (e) {}
}
const clawdMenu = $('#clawdMenu');
let pageMem = null; // 菜单里的选择按页记，见下面绑定菜单的地方
// 菜单打开后约 3 秒自己淡出：点里面的东西重新计时，鼠标停在菜单上不收
let cmTimer = 0, cmHover = false;
function cmArm() { clearTimeout(cmTimer); if (clawdMenu?.classList.contains('open') && !cmHover) cmTimer = setTimeout(() => toggleClawdMenu(false), 3000); }
function toggleClawdMenu(force) {
  if (!clawdMenu) return;
  const open = force !== undefined ? force : !clawdMenu.classList.contains('open');
  if (open && !document.body.classList.contains('ready')) return; // 书还没装订好，不弹菜单
  clawdMenu.classList.toggle('open', open); document.body.classList.toggle('cm-open', open);
  if (open) clawdMenu.style.width = clamp($('#bar').offsetWidth, 276, 400) + 'px'; // 和按钮条左右对齐
  clawdMenu.setAttribute('aria-hidden', open ? 'false' : 'true');
  if (open) { cmHover = false; cmArm(); } else clearTimeout(cmTimer);
  const cb = $('#bar [data-go="clawd"]'); if (cb && cb.classList.contains('sel') !== open) { cb.classList.toggle('sel', open); cb.setAttribute('aria-expanded', open ? 'true' : 'false'); }
}
if (clawdMenu) {
  clawdMenu.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { cmHover = true; clearTimeout(cmTimer); } });
  clawdMenu.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { cmHover = false; cmArm(); } });
  clawdMenu.addEventListener('pointerdown', cmArm);
}
// 按钮条的反馈：按下去很轻的一声「嗒」（安卓再短震一下）；开关是真开关的两声，开的那声亮一点
function glassTick() { foley.play('tick'); if (navigator.vibrate) try { navigator.vibrate(6); } catch (e) {} }
function chime(up) { foley.play(up ? 'on' : 'off'); }
function kick(b) { b.classList.remove('kick'); void b.offsetWidth; b.classList.add('kick'); }
$('#bar').addEventListener('animationend', (e) => { const b = e.target.closest && e.target.closest('button'); if (b) b.classList.remove('kick'); });
$('#bar').addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-go]'); if (!b || (b.classList.contains('off') && (b.dataset.go === 'prev' || b.dataset.go === 'next'))) return; unlockAudio(); glassTick(); });
function syncBar() { const m = $('#bar [data-go="music"]'); if (m) m.classList.toggle('live', music.playing); }
music.onChange = syncBar;
// iPhone 的 Safari：按钮条平时只留页码，点开才展开，4 秒没人碰就收回；Clawd 菜单开着时不收
const MINI = document.documentElement.matches('.under:not(.app)') || Q.has('mini'); let miniTimer = 0;
function setMini(open) {
  if (!MINI) return; clearTimeout(miniTimer); const d = document.documentElement, c = $('#count');
  d.classList.toggle('bar-open', open); c.setAttribute('aria-expanded', String(open)); lastInput = tNow;
  if (open) miniTimer = setTimeout(function idle() { if (clawdMenu?.classList.contains('open')) miniTimer = setTimeout(idle, 1000); else setMini(false); }, 4000);
}
if (MINI) {
  document.documentElement.classList.add('mini'); const c = $('#count');
  c.tabIndex = 0; c.setAttribute('role', 'button'); c.setAttribute('aria-label', tx('展开按钮条', 'Show controls')); c.setAttribute('aria-expanded', 'false');
  c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setMini(!document.documentElement.classList.contains('bar-open')); } });
  canvas.addEventListener('pointerdown', () => setMini(false)); // 回去翻书：马上收起
}
$('#bar').addEventListener('click', (e) => {
  const b = e.target.closest('[data-go]');
  if (MINI) { const was = document.documentElement.classList.contains('bar-open'); setMini(!was || !!b); if (!was || !b) { unlockAudio(); glassTick(); return; } }
  if (!b) return; unlockAudio(); lastInput = tNow;
  const g = b.dataset.go; if (g === 'next') stepPage(1); if (g === 'prev') stepPage(-1); if (g === 'reset') { recenter(); if (haul.px || haul.pz) { haul.home = true; haul.tx = haul.tz = 0; } }
  if (g === 'sound') { if (!muted) chime(false); muted = !muted; sfx.setMuted(muted); music.setMuted(muted); b.classList.toggle('off', muted); if (!muted) chime(true); }
  if (g === 'music') { const off = music.toggle(); b.classList.toggle('off', off); chime(!off); }
  if (g === 'clawd') { e.stopPropagation(); toggleClawdMenu(); chime(clawdMenu?.classList.contains('open')); }
  if (!(b.classList.contains('off') && (g === 'prev' || g === 'next'))) kick(b);
});
document.addEventListener('click', (e) => { if (clawdMenu?.classList.contains('open') && !e.target.closest('#clawdMenu, [data-go="clawd"]')) toggleClawdMenu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggleClawdMenu(false); });
$('#mic').addEventListener('click', () => micOn());
// 看大图：往下拖可以关掉
const lb = $('#lightbox'), lbImg = $('#lightbox img'); let lbAt = -1; // 大图打开的时刻：盖住书以后不用再画书
function openLightbox(src = ASSET.photo, title = C.COPY.photo.title, meta = C.COPY.photo.meta, shot = false, from = null) {
  lbAt = tNow; lb.classList.toggle('shot', shot); lbImg.src = src; $('#lbTitle').textContent = title; $('#lbMeta').textContent = meta; lb.classList.add('open'); lbImg.style.transform = '';
  if (from && lbImg.animate) (lbImg.decode ? lbImg.decode() : Promise.resolve()).catch(() => 0).then(() => { // 从书里那块屏幕的位置飞出来
    const R = lbImg.getBoundingClientRect(); if (!R.width) return;
    lbImg.animate([{ transform: `translate(${from.cx - R.left - R.width / 2}px, ${from.cy - R.top - R.height / 2}px) scale(${from.w / R.width})` }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.2,.85,.25,1)' });
  });
}
// 手机：屏幕没亮时点一下先亮；亮了再点，截图放大显示
function openPhoneShot(p) {
  if (p.open < 0.5) { p.openAt = tNow; return; } // 还合着：先弹开
  if (!p.lit) { p.litAt = tNow; return; } // 还黑着：先亮
  p.flashAt = tNow; noiseBurst(0.05, 5200, 2400, 0.4); // 截屏：屏幕闪一下，咔嚓一声
  const P = C.COPY.phone, from = screenRectOf(p.front);
  setTimeout(() => { const src = ASSET.phone || C.phoneShot(IMG.phone).toDataURL('image/png'); openLightbox(src, P.title || '', P.meta || '', true, from); }, 220);
}
// 一块面在屏幕上的位置和宽度，截图从这里飞出来
const _c = new THREE.Vector3();
function screenRectOf(mesh) {
  const b = mesh.geometry.boundingBox || (mesh.geometry.computeBoundingBox(), mesh.geometry.boundingBox); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) { _c.set(x, y, 0); mesh.localToWorld(_c).project(camera); const sx = (_c.x + 1) / 2 * VW, sy = (1 - _c.y) / 2 * CH - UNDER.t; x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy); }
  return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0 };
}
function phoneUpdate(dt) {
  const p = pieceById.phone; if (!p) return; dt = Math.min(dt, 1 / 30);
  const here = p.spread === nTurned && p.u >= 0.97;
  if (!here) { p.openAt = 0; p.litAt = 0; p.lit = false; } else if (!p.openAt) p.openAt = tNow + 0.3; // 立稳以后停一下再弹开
  const want = here && tNow >= p.openAt ? 1 : 0;
  if (want && !p.popped) { p.popped = true; if (!foley.play('stand')) sfx.flap({ size: 0.34, up: true }); } if (!want) p.popped = false;
  p.openV += ((want - p.open) * 230 - p.openV * 11) * dt; p.open += p.openV * dt; // 弹簧：弹开时会多张开一点再回来
  if (!want && p.open < 0) { p.open = 0; p.openV = 0; }
  if (want && !p.litAt && tNow > p.openAt + 0.55) p.litAt = tNow;
  if (p.litAt && !p.lit) { p.lit = true; foley.play('ding'); }
  const mat = p.front.material, tex = p.lit ? p.texB : p.texA; if (mat.map !== tex) { mat.map = mat.emissiveMap = tex; }
  const k = p.lit ? Math.min(1, (tNow - p.litAt) / 0.5) : 1, f = Math.max(0, 1 - (tNow - p.flashAt) / 0.3);
  mat.color.setScalar(p.lit ? 0.3 + 0.7 * k : 1); mat.emissiveIntensity = (p.lit ? 0.3 * k : 0) + 1.4 * f * f; // 慢慢亮起来；截屏时闪一下
  if (p.ring) { const t = p.lit ? tNow - p.litAt - 0.45 : -1, ph = t % 0.85; const on = t >= 0 && t < 1.7; p.ring.material.opacity = on ? 0.85 * (1 - ph / 0.85) : 0; p.ring.scale.setScalar(on ? 1 + ph * 2.4 : 1); p.ring.visible = on; }
}
function closeLightbox() { lbAt = -1; lb.classList.remove('open'); }
{
  let y0 = null, dy = 0, t0 = 0;
  lb.addEventListener('pointerdown', (e) => { lb.setPointerCapture(e.pointerId); y0 = e.clientY; dy = 0; t0 = performance.now(); lbImg.style.transition = 'none'; });
  lb.addEventListener('pointermove', (e) => { if (y0 === null) return; dy = e.clientY - y0; lbImg.style.transform = `translateY(${dy}px) scale(${1 - Math.min(0.25, Math.abs(dy) / 1200)})`; lb.style.setProperty('--bg', String(1 - Math.min(1, Math.abs(dy) / 400))); });
  lb.addEventListener('pointercancel', () => { y0 = null; lbImg.style.transition = ''; lbImg.style.transform = ''; lb.style.removeProperty('--bg'); });
  lb.addEventListener('pointerup', () => {
    if (y0 === null) return; const v = dy / Math.max(1, performance.now() - t0); lbImg.style.transition = ''; lb.style.removeProperty('--bg');
    if (Math.abs(dy) < 6 || dy > 120 || v > 0.6) closeLightbox(); else lbImg.style.transform = ''; y0 = null;
  });
}

// ------------------------------------------------------------------ Clawd：能点、能拎起来扔的小橙人
// 每个跨页有它站的位置（世界坐标 x、z）。翻页时它跳过去；拎起来松手，按松手时的速度飞出去，落地会弹一下
// Clawd 在每个跨页站的位置（世界坐标 x, z；书脊 x = 0，左页为负）。合照页站在照片左前方，不挡参数表
const SPOTS = [[3.0, 12.2], [15.4, 5.6], [4.8, 9.4], [3.4, 9.8], [2.8, 24.0], [12.2, 7.2], [-4.6, 22.6], [16.0, 9.0], [-14.2, 9.6]];
if (C.CV === 5) { SPOTS[0] = [-4.7, 12.4]; SPOTS[4] = [-10, 11.9]; SPOTS[6] = [-9.6, 11.2]; SPOTS[7] = [15.6, 12.4]; } // 封面：站在书旁边的雪地上，不挡书名；合照、许愿：站在左页空着的地方，不踩信封和贴纸
// SPOTS 是按宽屏摆的。屏幕窄一些（比如 4:3）时，书前面桌上的几个点会落到屏幕底边外、底栏后面，
// 它说话的气泡就压在底栏上。这里按镜头停稳后的样子量一下：脚落到提示和按钮那一块里，就沿 z 往书那边挪；
// 离屏幕左右边不到一个身位，就往中间挪。拎起来扔到的位置（bud.custom）不动，那是看的人自己放的
const safeCam = new THREE.PerspectiveCamera(), safeV = new THREE.Vector3(), safeHome = { key: '', p: null };
const spotOf = (n) => (C.CV === 5 && n === 0 && VH > VW * 1.15 ? [10.5, 22] : SPOTS[n]); // 竖屏封面左右没有空地，站在书前面
function homeOf(n) {
  if (bud.custom[n]) return bud.custom[n];
  const key = VW + 'x' + VH + ':' + n + ':' + cam.tx + ':' + cam.zoom + ':' + Math.round(ui.bot) + ':' + Math.round(ui.top) + ':' + nTurned;
  if (safeHome.key === key) return safeHome.p;
  const p0 = PITCH(), d = fitDist(false, C.CV === 5 ? p0 : undefined) * cam.zoom, tgt = new THREE.Vector3(cam.tx + cam.px, 2.2, 1.2 + cam.pz);
  safeCam.copy(camera); safeCam.setViewOffset(VW, VH, 0, -shiftY(), VW, VH);
  safeCam.position.set(tgt.x, tgt.y + Math.sin(p0) * d, tgt.z + Math.cos(p0) * d); safeCam.lookAt(tgt); safeCam.updateMatrixWorld();
  const at = (x, z) => { safeV.set(x, surfaceY(x, z), z); if (C.CV !== 5) root.localToWorld(safeV); safeV.project(safeCam); return [(safeV.x + 1) / 2 * VW, (1 - safeV.y) / 2 * VH]; };
  const floorY = VH - ui.bot - (C.CV === 5 ? 14 : 6), edge = C.CV === 5 ? Math.min(VW * 0.24, Math.abs(at(cam.tx + bud.hw * 1.12, spotOf(n)[1])[0] - at(cam.tx, spotOf(n)[1])[0]) + 10) : Math.min(48, VW * 0.08);
  let [x, z] = spotOf(n);
  if (at(x, z)[1] > floorY) { let lo = z - 24, hi = z; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (at(x, m)[1] > floorY) hi = m; else lo = m; } z = lo; }
  const sx = at(x, z)[0];
  if (sx < edge || sx > VW - edge) { const c = cam.tx; let lo = c, hi = x; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2, mx = at(m, z)[0]; if (mx < edge || mx > VW - edge) hi = m; else lo = m; } x = lo; }
  safeHome.key = key; safeHome.p = [x, z]; return safeHome.p;
}
const GRAV = 70;
const bud = { g: null, p: new THREE.Vector3(), at: new THREE.Vector3(), v: new THREE.Vector3(), state: 'ground', pose: '', poseHold: 'c', poseUntil: 0, blinkAt: 2.5, blinkEnd: 0,
  sq: 0, sqv: 0, tilt: 0, tiltv: 0, sayAt: -9, sayUntil: -9, sayTex: {}, idx: {}, greeted: {}, hopAt: -1, arriving: false, danceUntil: 0, nextDance: 0,
  heldY: 0, hist: [], spot: 0, landT: 0, mats: {}, custom: {}, tk: {}, task: null, returnAt: -1, thrown: false, wear: {}, wearOn: null, zzz: false };
const lastPtr = { x: -1, y: -1 };
addEventListener('pointermove', (e) => { lastPtr.x = e.clientX; lastPtr.y = e.clientY; lastAct = tNow; });
function surfaceY(x, z) {
  if (Math.abs(z) > CD / 2) { for (const r of desk.solids()) if (Math.hypot(x - r.x, z - r.z) < r.R * 0.8) return r.top; return 0; }
  const L = x >= 0 ? (nTurned < N ? leaves[nTurned] : null) : (nTurned > 0 ? leaves[nTurned - 1] : null);
  if (!L || Math.abs(x) > (L.cover ? CW : W)) return 0;
  if (L.cover) return L.py + Math.abs(Math.sin(L.va)) * Math.abs(x) + L.t / 2;
  return surf(x >= 0 ? L.sheet.R : L.sheet.L, Math.abs(x)) + curlUp(Math.abs(x) / W, clamp(z / D + 0.5, 0, 1), L.sheet.up[x >= 0 ? 0 : 1], L.i) + TH2 + 0.02;
}
const footY = (x, z) => C.CV === 5 ? Math.max(surfaceY(x, z), surfaceY(x - bud.hw * 0.9, z), surfaceY(x + bud.hw * 0.9, z)) : surfaceY(x, z); // 披风比脚宽，按最高的那一处站
function buddyInit() {
  const fine = C.CV === 5 && !!IMG.clawd_cape, arts = Object.fromEntries(C.CLAWD_POSES.map((k) => [k, fine ? C.clawdPic(IMG.clawd_cape, 'cape', k) : C.clawdArt(k)])), a0 = arts.c;
  for (const k in arts) bud.mats[k] = { f: texOf(arts[k].front, false, 0), b: texOf(arts[k].back, false, 1) };
  const geo = new THREE.PlaneGeometry(a0.wcm, a0.hcm).translate(0, a0.hcm / 2 - a0.padcm, 0);
  const fib = tiled(FIBRE, a0.wcm, a0.hcm, FIBRE_CM);
  bud.front = new THREE.Mesh(geo, paperMat(bud.mats.c.f, { alphaTest: 0.5, nrm: fib, nScale: 0.35 }));
  bud.backM = new THREE.Mesh(geo, paperMat(bud.mats.c.b, { side: THREE.BackSide, alphaTest: 0.5, nrm: fib, nScale: 0.35 })); bud.backM.position.z = -CARD_T;
  bud.edges = {}; for (const k in arts) bud.edges[k] = cardEdge(arts[k].front, a0.wcm, a0.hcm, a0.padcm);
  bud.front.castShadow = bud.backM.castShadow = true; bud.front.receiveShadow = true;
  bud.hC = a0.hcm - a0.padcm * 2; if (fine) { bud.hC = 3.3; bud.kits = { cape: { arts, geo, hw: a0.hw, mats: bud.mats, edges: bud.edges } }; bud.kit = 'cape'; } bud.hw = fine ? a0.hw : (a0.wcm / 2 - a0.padcm) * 0.72; bud.mask = alphaMask(a0.front);
  bud.body = new THREE.Group(); bud.body.add(bud.front, bud.backM, ...Object.values(bud.edges)); for (const k in bud.edges) bud.edges[k].visible = k === 'c';
  // 背后折起来的小支架
  const sl = bud.hC * 0.72; bud.stand = new THREE.Mesh(new THREE.PlaneGeometry(1.1, sl / Math.cos(0.5)).translate(0, -sl / Math.cos(0.5) / 2, 0), strutMat);
  bud.stand.position.set(0, sl, -0.05); bud.stand.castShadow = !fine; bud.stand.visible = !fine;
  bud.g = new THREE.Group(); bud.g.name = 'clawd'; bud.g.add(bud.body, bud.stand); root.add(bud.g);
  const sc = C.cv(64, 64), sg2 = sc.getContext('2d'), gr = sg2.createRadialGradient(32, 32, 1, 32, 32, 31); gr.addColorStop(0, 'rgba(60,40,25,0.45)'); gr.addColorStop(1, 'rgba(60,40,25,0)'); sg2.fillStyle = gr; sg2.fillRect(0, 0, 64, 64);
  bud.shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-HALF), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false })); root.add(bud.shadow);
  bud.bubble = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false, toneMapped: false }));
  bud.bubble.center.set(0.5, 0); bud.bubble.renderOrder = 10; bud.bubble.visible = false; root.add(bud.bubble);
  bud.spot = nTurned; const s = SPOTS[nTurned]; bud.p.set(s[0], surfaceY(s[0], s[1]), s[1]);
  // 装扮挂在身体上，跟着压扁拉长。底边是折痕：收起来时往后倒平，戴上时立起来，带一点回弹
  const WEAR_Y = { phones: 1.15, beanie: bud.hC - 0.32, shades: 1.62, party: bud.hC - 0.12, nightcap: bud.hC - 0.4, cape: 0.02 }, WEAR_X = { party: 0.55, nightcap: -0.15 };
  for (const k in C.CLAWD_WEAR) {
    if (fine && k === 'cape') continue;
    const a = C.wearArt(k), g = new THREE.Group(), geo = new THREE.PlaneGeometry(a.wcm, a.hcm).translate(0, a.hcm / 2 - a.padcm, 0);
    const f = new THREE.Mesh(geo, paperMat(texOf(a.front, false, 0), { alphaTest: 0.5 })), b = new THREE.Mesh(geo, paperMat(texOf(a.back, false, 1), { side: THREE.BackSide, alphaTest: 0.5 }));
    b.position.z = -CARD_T; f.castShadow = b.castShadow = true; g.add(f, b, cardEdge(a.front, a.wcm, a.hcm, a.padcm));
    g.position.set(WEAR_X[k] || 0, WEAR_Y[k], k === 'shades' || k === 'phones' ? 0.06 : 0.03); g.visible = false; bud.body.add(g);
    if (k === 'cape' && !fine) { const q = C.wearArt('capeback'), bg = new THREE.PlaneGeometry(q.wcm, q.hcm).translate(0, q.hcm / 2 - q.padcm, 0), m = new THREE.Mesh(bg, paperMat(texOf(q.front, false, 0), { alphaTest: 0.5 })), n = new THREE.Mesh(bg, paperMat(texOf(q.back, false, 1), { side: THREE.BackSide, alphaTest: 0.5 })), e = cardEdge(q.front, q.wcm, q.hcm, q.padcm); m.position.z = e.position.z = -0.3; n.position.z = -0.3 - CARD_T; m.castShadow = n.castShadow = true; g.add(m, n, e); g.position.z = 0.08; }
    bud.wear[k] = { g, a: 0, v: 0 };
  }
}
// 每页戴什么：屏幕里戴耳机，合照那页戴毛线帽，发布会戴墨镜，许愿和最后一页戴派对帽，封底戴睡帽
const WEAR = C.CV === 5 ? Array(9).fill('cape') : [null, null, 'phones', null, 'beanie', 'shades', 'party', 'party', 'nightcap'];
function setBuddyWear(w) {
  bud.wearPin = w || null;
  if (w === 'none') bud.wearOn = null;
  else if (w) bud.wearOn = w;
  else bud.wearOn = WEAR[bud.spot];
}
function wearUpdate(dt) {
  if (bud.wearPin) bud.wearOn = bud.wearPin === 'none' ? null : bud.wearPin;
  else if (bud.state === 'ground' && !bud.dodge && !bud.task && tNow - bud.landT > 0.25 && Math.hypot(bud.p.x - homeOf(bud.spot)[0], bud.p.z - homeOf(bud.spot)[1]) < 1.5) bud.wearOn = WEAR[bud.spot];
  if (bud.kits) setKit((bud.wearPin || 'cape') === 'cape' || (LATE && !IMG.clawd_plain) ? 'cape' : 'plain');
  for (const k in bud.wear) {
    const o = bud.wear[k], to = bud.wearOn === k ? 1 : 0; if (!to && o.a < 0.01 && Math.abs(o.v) < 0.01) { o.a = 0; o.v = 0; o.g.visible = false; continue; }
    if (to && o.a === 0 && o.v === 0) sfx.flap({ size: 0.14, up: true });
    o.v += (230 * (to - o.a) - (to ? 13 : 22) * o.v) * dt; o.a += o.v * dt; if (o.a < 0) { o.a = 0; o.v = 0; }
    o.g.visible = o.a > 0.01; o.g.rotation.x = -HALF * (1 - Math.min(o.a, 1.15));
  }
}
// 细做的 Clawd 有两套图：穿披风的、不穿的。换别的装扮时才去画第二套
function setKit(kind) {
  if (!bud.kits || bud.kit === kind) return; let K = bud.kits[kind];
  if (!K) { const arts = Object.fromEntries(C.CLAWD_POSES.map((k) => [k, IMG['clawd_' + kind] ? C.clawdPic(IMG['clawd_' + kind], kind, k) : C.clawdArt(k)])), a = arts.c; K = bud.kits[kind] = { arts, hw: a.hw, geo: new THREE.PlaneGeometry(a.wcm, a.hcm).translate(0, a.hcm / 2 - a.padcm, 0), mats: {}, edges: {} }; for (const k in arts) { K.mats[k] = { f: texOf(arts[k].front, false, 0), b: texOf(arts[k].back, false, 1) }; bud.body.add(K.edges[k] = cardEdge(arts[k].front, a.wcm, a.hcm, a.padcm)); } }
  for (const e in bud.edges) bud.edges[e].visible = false; bud.kit = kind; bud.mats = K.mats; bud.edges = K.edges; bud.hw = K.hw; bud.mask = alphaMask(K.arts.c.front); bud.front.geometry = bud.backM.geometry = K.geo; const p = bud.pose || 'c'; bud.pose = null; setPose(p);
}
function setPose(k) { if (bud.pose === k) return; bud.pose = k; bud.front.material.map = bud.mats[k].f; bud.backM.material.map = bud.mats[k].b; for (const e in bud.edges) bud.edges[e].visible = e === k; }
function line(n) { const arr = C.COPY.clawd[n], i = bud.idx[n] || 0; bud.idx[n] = i + 1; return arr[i % arr.length]; }
function bubbleSide() { const sp = bud.p.clone().project(camera); return sp.x > 0.3 ? 'r' : sp.x < -0.3 ? 'l' : 'c'; }
function bubbleArt(side) {
  const key = side + bud.sayText, art = C.sayArt(bud.sayText, side), t = bud.sayTex[key] || (bud.sayTex[key] = texOf(art, false, nTurned));
  if (art.baked && !art.done) { const w = want(art); if (w) w.then(() => { if (!art.done && art.img) { TODO.delete(art); upload(art); } }); }
  bud.bubble.material.map = t; bud.bubble.material.needsUpdate = true; bud.bubble.userData.aspect = art.width / art.height; bud.bubble.center.set(C.TAIL[side], 0); bud.side = side;
}
function say(text, dur = 2.6) {
  if (!decorState.mascot || !bud.bubble) return;
  bud.sayText = text; bubbleArt(bubbleSide());
  bud.sayAt = tNow; bud.sayUntil = tNow + dur; bud.bubble.visible = true;
}
function jump(vy, pose = 'happy', hold = 0.8) { if (bud.state === 'held') return; bud.v.y = Math.max(bud.v.y, vy); bud.state = 'air'; bud.sqv += 3; bud.poseHold = pose; bud.poseUntil = tNow + hold; }
const _seen = new THREE.Vector3();
function hop(tx, tz, h = 4) {
  const y0 = bud.p.y, y1 = surfaceY(tx, tz), top = Math.max(y0, y1) + h;
  const vy = Math.sqrt(2 * GRAV * Math.max(0.1, top - y0)), T = vy / GRAV + Math.sqrt(2 * Math.max(0.1, top - y1) / GRAV);
  bud.v.set((tx - bud.p.x) / T, vy, (tz - bud.p.z) / T); bud.state = 'air'; bud.sqv += 4; bud.arriving = true; bud.thrown = false;
  sfx.flap({ size: 0.22, up: true });
}
function buddyOnSpread(n) { if (!bud.g) return; if (bud.spot !== n) bud.wearOn = null; bud.spot = n; bud.danceUntil = 0; bud.returnAt = -1; bud.task = null; if (bud.state !== 'held') bud.hopAt = tNow + 0.12; }
// 戳一下 Clawd：它跳到该去的地方，替你做这一页的事
function buddyTask(n) {
  const T = C.COPY.clawdTask, k = (bud.tk[n] = (bud.tk[n] || 0) + 1) - 1;
  if (n === 0) return { t: T.open, to: [CW - 3.4, 6.5], run: next };
  if (n === 1) return { t: T.next, to: [W - 3.2, 2.6], run: next };
  if (n === SP.laugh) return { t: T.laugh, to: [9.5, 8.0], run: () => laughNow(7) };
  if (n === SP.launch) return { t: T.slide, to: [9.0, 8.2], run: () => pieceAction(pieceById.presenter) };
  if (n === SP.screen) return { t: T.screen, to: [9.6, 8.4], run: () => pieceAction(pieceById.monitor) };
  if (n === SP.photo) return { t: T.photo, to: [3.4, 10.8], run: openLightbox };
  if (n === SP.wish) {
    if (flame.list.some((f) => !f.on)) return { t: T.relight, to: [9.0, 11.4], run: relight };
    if (!flame.mic && navigator.mediaDevices) return { t: T.mic, run: micOn, now: true };
    return { t: T.self };
  }
  if (n === SP.finale) return [{ t: T.gift, to: [12.8, 6.6], run: () => pieceAction(pieceById.gift) }, { t: T.balloon, to: [-13.6, 2.6], run: () => pieceAction(pieceById.balloonP) }, { t: T.balloon, to: [-6.0, 1.2], run: () => pieceAction(pieceById.balloonR) }][k % 3];
  if (n === N) return { t: T.restart, run: () => jumpTo(1) };
  return null;
}
function finishTask(task) {
  bud.task = null; bud.poseHold = 'happy'; bud.poseUntil = tNow + 0.9; bud.returnAt = task.to ? tNow + 3.2 : -1;
  const spot = bud.spot;
  Promise.resolve(task.run?.()).then((ok) => { if (task.t[1] && ok !== false) setTimeout(() => { if (bud.spot === spot) say(task.t[1], 2.2); }, 350); });
}
function buddyPoke() {
  if (bud.task || bud.state === 'held') return;
  const task = buddyTask(bud.spot);
  if (!task) { if (bud.state === 'ground') jump(20); say(line(bud.spot)); return; }
  say(task.t[0], task.to ? 3.2 : 2.2);
  if (task.now) { if (bud.state === 'ground') jump(14); finishTask(task); return; }
  if (!task.to) { if (bud.state === 'ground') jump(16); if (task.run) setTimeout(() => finishTask(task), 450); return; }
  bud.task = task; bud.hopAt = -1; bud.returnAt = -1; hop(task.to[0], task.to[1], 3.5);
}
function buddyGrab() { bud.task = null; bud.returnAt = -1; bud.state = 'held'; bud.hopAt = -1; bud.arriving = false; bud.heldY = Math.max(0, surfaceY(bud.p.x, bud.p.z)) + 4.5; bud.hist = []; say(C.COPY.clawd.held, 1.6); sfx.flap({ size: 0.25, up: true }); }
function buddyDrag(e) {
  aim(e);
  const q = new THREE.Vector3(); if (!ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -bud.heldY), q)) return;
  q.x = clamp(q.x, -W - 6, W + 6); q.z = clamp(q.z, -D / 2 - 4, D / 2 + 5);
  bud.hist.push({ t: tNow, x: q.x, z: q.z }); if (bud.hist.length > 8) bud.hist.shift();
}
function buddyRelease() {
  const h = bud.hist, a = h.find((o) => tNow - o.t < 0.12) || h[0], b = h[h.length - 1];
  if (a && b && b.t > a.t) { bud.v.set((b.x - a.x) / (b.t - a.t), 6, (b.z - a.z) / (b.t - a.t)); } else bud.v.set(0, 0, 0);
  const sp = Math.hypot(bud.v.x, bud.v.z); if (sp > 55) { bud.v.x *= 55 / sp; bud.v.z *= 55 / sp; }
  bud.state = 'air'; bud.arriving = false; bud.thrown = true; bud.poseHold = 'up'; bud.poseUntil = tNow + 0.6;
}
function buddyReact(kind) {
  if (!bud.g || bud.state === 'held') return;
  if (kind === 'blown') setTimeout(() => { jump(16, 'happy', 1.4); say(C.COPY.clawd.blown); }, 700);
  if (kind === 'pop') { jump(24, 'wow', 0.9); say(C.COPY.clawd.pop, 1.8); }
  if (kind === 'laugh' && bud.state === 'ground') jump(10, 'squint', 0.9);
  const here = bud.spot === SP.launch && bud.state === 'ground' && !bud.task && !bud.dodge;
  if (kind === 'slide' && here) jump(8, 'happy', 0.5);
  if (kind === 'only' && here) { jump(19, 'wow', 1.5); say(C.COPY.clawd.only, 2.6); }
  if (kind === 'love') setTimeout(() => jump(17, 'love', 1.8), 120);
  if (kind === 'burst') setTimeout(() => jump(17, 'happy', 1.2), 120);
  if (kind === 'dance' && bud.spot === SP.screen) { bud.danceUntil = tNow + 3.2; bud.nextDance = tNow + 0.1; }
}
// Clawd 的身体当成一根竖着的胶囊（脚到头，半径 BUD_R）。碰到立起来的卡片：被推开，速度沿卡片法线反弹；
// 卡片被碰得往后仰或往前倾，再由原来的弹簧拉回来。只算卡片真正有纸的地方（按透明度），所以能从气球线旁边过去
const BUD_R = 1.2, _lp = new THREE.Vector3(), _inv = new THREE.Matrix4(), _wn = new THREE.Vector3();
let bumpT = 0;
const _rt = new THREE.Vector3(), _bs = new THREE.Vector3();
function collidePieces(P, V) {
  let hit = 0; const yaw = bud.g ? bud.g.rotation.y : 0; _rt.set(Math.cos(yaw), 0, -Math.sin(yaw)); // Clawd 身体横着的方向（他总是转过来面向镜头）
  for (const p of pieces) {
    if (!p.group.visible || p.u < 0.55 || p.gone) continue;
    _inv.copy(p.hinge.matrixWorld).invert();
    let best = null;
    for (const hy of [0.5, bud.hC * 0.5, bud.hC - 0.4]) for (const l of [0, -1, 1]) {
      const r = l ? 0.45 : BUD_R; _bs.set(P.x, P.y + hy, P.z).addScaledVector(_rt, l * bud.hw); root.localToWorld(_bs);
      _lp.copy(_bs).applyMatrix4(_inv);
      const zc = _lp.z + CARD_T / 2; if (Math.abs(zc) > r) continue;
      const u = (_lp.x + p.spec.wcm / 2) / p.spec.wcm, v = (_lp.y + p.spec.padcm) / p.spec.hcm;
      if (u < 0.01 || u > 0.99 || v < 0.01 || v > 0.99 || !hitOpaque(p, { x: u, y: v })) continue;
      const pen = r - Math.abs(zc); if (!best || pen > best.pen) best = { pen, side: zc >= 0 ? 1 : -1 };
    }
    if (!best) continue;
    const side = best.side; _wn.set(0, 0, side).transformDirection(p.hinge.matrixWorld); _wn.y = 0; _wn.normalize();
    P.addScaledVector(_wn, best.pen);
    const vn = V.dot(_wn);
    if (vn < 0) {
      V.addScaledVector(_wn, -1.4 * vn); hit = Math.max(hit, -vn);
      p.v -= side * clamp(-vn, 0, 40) * 0.2; p.wobv += (Math.random() - 0.5) * clamp(-vn, 0, 40) * 0.08;
      if (p === pieceById.presenter && -vn > 9 && nTurned === SP.launch) setTimeout(nextSlide, 60);
    } else hit = Math.max(hit, 0.01);
  }
  if (hit > 3 && tNow - bumpT > 0.15) { bumpT = tNow; foley.play('land', { gain: clamp(hit / 40, 0.3, 1) }); }
  return hit;
}
// 从书的侧面碰上去（起跳时脚比书面低，又水平进了书的范围）：退回去，水平速度反弹
function collideBook(P, V, x0, y0, z0) {
  const top = surfaceY(P.x, P.z); if (top < 0.05 || y0 >= top - 0.08 || surfaceY(x0, z0) >= top - 0.08) return false;
  const crossZ = Math.abs(z0) > CD / 2 && Math.abs(P.z) <= CD / 2;
  P.x = x0; P.z = z0; if (crossZ) V.z *= -0.35; else V.x *= -0.35;
  if (tNow - bumpT > 0.15) { bumpT = tNow; sfx.flap({ size: 0.3, up: false }); } return true;
}
// 正在翻的那张纸（或封面）：被手捏着、拖着，或者翻到一半。掀页角、封面自己轻轻掀一下不算
function sweeping(L) {
  if (L.cover) return !!L.drag || (L.goal !== null && Math.abs(L.goal - L.tb) > 0.3) || (L.tb > 0.35 && L.tb < PI - 0.35);
  return !!(L.hand || L.drag) || (L.sheet.awake && ((L.tb > 0.3 && L.tb < PI - 0.3) || (L.goal !== null && Math.abs(L.goal - L.tb) > 0.3)));
}
const pagesMoving = () => queue.length > 0 || !!wh.L || leaves.some(sweeping);
const onBookArea = (P) => Math.abs(P.z) < CD / 2 + 0.8 && P.x > (nTurned > 0 ? -CW : 0) - 0.8 && P.x < (nTurned < N ? CW : 0) + 0.8;
// 点到线段的距离（书页的横截面上）
function segDist(x, y, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(x - ax - dx * t, y - ay - dy * t); }
const _xs = new Float32Array((NU + 1) * 2);
// 翻动的纸扫到 Clawd 身上：把他往书外（朝读者那边）推，纸不会从他身体里穿过去
function collideLeaves(P, V) {
  const yaw = bud.g.rotation.y, rx = Math.cos(yaw), rz = -Math.sin(yaw); let hit = false;
  for (const L of leaves) {
    if (!L.visible || !sweeping(L)) continue;
    const half = L.cover ? CD / 2 : D / 2; if (Math.abs(P.z) > half + 0.6) continue;
    if (!L.cover) { const zr = clamp(P.z / (D / 2), -1, 1); for (let i = 0; i <= NU; i++) { L.sheet.point(i * W / NU, zr, _at); _xs[2 * i] = _at.x; _xs[2 * i + 1] = _at.y; } }
    const th = (L.cover ? L.t / 2 : TH2) + 0.35;
    for (const hy of [0.3, bud.hC * 0.5, bud.hC - 0.3]) for (const l of [-1, 0, 1]) {
      const x = P.x + rx * l * bud.hw, y = P.y + hy; let d = 99;
      if (L.cover) { const c = Math.cos(L.va), sn = Math.sin(L.va), along = x * c + (y - L.py) * sn; if (along > 0 && along < CW) d = Math.abs(-x * sn + (y - L.py) * c); }
      else for (let i = 0; i < NU; i++) d = Math.min(d, segDist(x, y, _xs[2 * i], _xs[2 * i + 1], _xs[2 * i + 2], _xs[2 * i + 3]));
      if (d < th) { hit = true; break; }
    }
    if (hit) break;
  }
  if (!hit) return false;
  P.z = Math.min(P.z + 0.7, CD / 2 + 2.4); V.z = Math.max(V.z, 16); V.y = Math.max(V.y, 5); V.x *= 0.5;
  if (bud.state === 'ground') { bud.state = 'air'; bud.sqv += 2; }
  if (tNow - bumpT > 0.25) { bumpT = tNow; sfx.flap({ size: 0.22, up: true }); }
  return true;
}
// 脚下的纸掀起来了：人跟着纸面往上走，脚不会陷进纸里
function ride(P, V) {
  const zr = P.z / (D / 2); if (Math.abs(zr) > 1.24) return; let top = -1;
  for (const L of leaves) { if (!L.visible || L.cover || !L.sheet.awake) continue; let px = 0, py = 0; for (let i = 0; i <= NU; i++) { L.sheet.point(i * W / NU, clamp(zr, -1, 1), _at); const x = _at.x, y = _at.y; if (i && Math.max(px, x) >= P.x - bud.hw && Math.min(px, x) <= P.x + bud.hw) { const q = Math.max(py, y); if (q > P.y - 0.02 && q - P.y < 2.4) top = Math.max(top, q); } px = x; py = y; } }
  if (top >= 0) { P.y = top + TH2 + 0.04; V.y = Math.max(V.y, 10); if (bud.state === 'ground') bud.state = 'air'; }
}
// 桌上的胶带卷：比卷顶低就被弹开，卷也跟着跳一下
function collideDesk(P, V) {
  for (const r of desk.solids()) {
    if (P.y > r.top - 0.15) continue; const dx = P.x - r.x, dz = P.z - r.z, d = Math.hypot(dx, dz), m = r.R + 0.9; if (d >= m) continue;
    const nx = d > 1e-3 ? dx / d : 1, nz = d > 1e-3 ? dz / d : 0; P.x = r.x + nx * m; P.z = r.z + nz * m;
    const vn = V.x * nx + V.z * nz; if (vn < 0) { V.x -= 1.5 * vn * nx; V.z -= 1.5 * vn * nz; desk.bump(r.o, clamp(-vn / 30, 0.2, 1)); if (tNow - bumpT > 0.15) { bumpT = tNow; sfx.flap({ size: 0.24, up: false }); } }
  }
}
// 转屏时，Clawd 直接站到新的位置，不用跳过去
function budHome() { if (!bud.g || bud.state !== 'ground' || bud.task || pagesMoving()) return; const h = homeOf(bud.spot); bud.p.set(h[0], surfaceY(h[0], h[1]), h[1]); bud.at.copy(bud.p); bud.v.set(0, 0, 0); }
function buddyUpdate(dt) {
  if (!bud.g || !decorState.mascot) return;
  const P = bud.p, V = bud.v, home = homeOf(bud.spot);
  // 翻页的时候纸会扫过整个书面：Clawd 先跳到书前面的桌上让开，纸都落定了再跳回去
  const moving = pagesMoving(); if (moving) bud.sweepT = tNow;
  if (moving && !bud.dodge && bud.state !== 'held' && !intro.on && onBookArea(P)) {
    bud.dodge = true; bud.task = null; bud.returnAt = -1; bud.sayUntil = Math.min(bud.sayUntil, tNow); hop(clamp(P.x, -W + 2, W - 2), CD / 2 + 2.3 + (C.CV === 5 ? 1.2 : 0), 1.6);
    if (C.CV === 5) { const T = 0.32; V.set((clamp(P.x, -W + 2, W - 2) - P.x) / T, GRAV * T * 0.5 + (0 - P.y) / T, (CD / 2 + 6 - P.z) / T); } // 跳得高一点、远一点，从露出来的纸条上面过去
  }
  if (bud.dodge && !moving && tNow - bud.sweepT > 0.3 && bud.state === 'ground') { bud.dodge = false; if (bud.hopAt < 0) bud.hopAt = tNow + 0.12; }
  if (bud.hopAt > 0 && tNow >= bud.hopAt && !bud.dodge && !moving) { bud.hopAt = -1; hop(home[0], home[1], (C.CV === 5 ? 5.6 : 4) + Math.hypot(home[0] - P.x, home[1] - P.z) * 0.14); }
  if (bud.state === 'held') {
    const h = bud.hist[bud.hist.length - 1];
    if (h) { const k = 1 - Math.exp(-dt * 22), ox = P.x; P.x = lerp(P.x, h.x, k); P.z = lerp(P.z, h.z, k); bud.tiltv += ((ox - P.x) / Math.max(dt, 1e-3)) * 0.02 * dt * 60; }
    P.y = lerp(P.y, bud.heldY, 1 - Math.exp(-dt * 14));
    collidePieces(P, V.set(0, 0, 0)); // 拎着也穿不过立起来的卡片
  } else if (bud.state === 'air') {
    const x0 = P.x, y0 = P.y, z0 = P.z;
    V.y -= GRAV * dt; P.addScaledVector(V, dt);
    if (!bud.arriving) { collidePieces(P, V); collideBook(P, V, x0, y0, z0); }
    collideLeaves(P, V); collideDesk(P, V);
    const cx = cam.cur.tx, rx = nTurned > 0 && nTurned < N ? (C.CV === 5 ? W - 1.5 : W + 2.5) : W / 2 + (C.CV === 5 ? 5.5 : 3);
    if (!bud.arriving && (P.x < cx - rx || P.x > cx + rx)) { P.x = clamp(P.x, cx - rx, cx + rx); V.x *= -0.4; }
    // 让开的时候也不能跳出画面：脚下那一点始终留在屏幕里
    let zMax = D / 2 + (C.CV === 5 ? 6.6 : 4); const keep = C.CV === 5 && bud.dodge; if (keep) while (zMax > CD / 2 + 2.6 && _seen.set(P.x, 0, zMax).project(camera).y < -0.9) zMax -= 0.4;
    if ((!bud.arriving || keep) && (P.z > zMax || P.z < -D / 2 - 2)) { P.z = clamp(P.z, -D / 2 - 2, zMax); V.z *= -0.4; }
    const floor = footY(P.x, P.z);
    if (P.y <= floor && V.y < 0) {
      const imp = -V.y; P.y = floor;
      if (imp > 16 && !bud.arriving) { V.y = imp * 0.34; V.x *= 0.55; V.z *= 0.55; bud.sqv -= imp * 0.05; foley.play('land', { gain: 0.8 }); }
      else {
        V.set(0, 0, 0); bud.state = 'ground'; bud.landT = tNow; bud.sqv -= Math.min(imp, 40) * 0.055; foley.play('land', { gain: clamp(imp / 45, 0.4, 1) });
        if (floor < 0.05) desk.stomp(P.x, P.z, clamp(imp / 40, 0.15, 1));
        // 扔到书上就留在那儿；扔到桌上，过一会儿自己跳回来
        if (bud.arriving) { bud.arriving = false; if (bud.task) finishTask(bud.task); }
        else if (bud.thrown && floor > 0.05) bud.custom[bud.spot] = [P.x, P.z];
        bud.thrown = false;
      }
    }
  } else {
    collideLeaves(P, V); if (collidePieces(P, V)) { if (V.lengthSq() > 4) bud.state = 'air'; else V.set(0, 0, 0); } // 站着也会被立起来的卡片、翻起来的纸推开
    const f = footY(P.x, P.z), vs = (f - P.y) / Math.max(dt, 1e-3);
    if (vs > 9) { bud.state = 'air'; V.set(0, vs * 1.05 + 3, 0); P.y = f; }
    else if (f < P.y - 0.6) { bud.state = 'air'; V.set(0, 0, 0); }
    else P.y = f;
    // 被扔到桌上或者书外面，过一会儿自己跳回来
    const away = Math.hypot(P.x - home[0], P.z - home[1]) > 1.5;
    if (bud.returnAt > 0 && tNow > bud.returnAt) { bud.returnAt = -1; bud.hopAt = tNow; }
    if (C.CV === 5 && !away && !bud.custom[bud.spot] && !bud.task && !bud.dodge && !moving && bud.hopAt < 0 && Math.hypot(P.x - home[0], P.z - home[1]) > 0.02) { const k = 1 - Math.exp(-dt * 9); P.x = lerp(P.x, home[0], k); P.z = lerp(P.z, home[1], k); } // 提示按钮晚一点才出现，位置跟着变：慢慢挪过去，不被按钮挡住
    if (away && f < 0.05 && bud.hopAt < 0 && bud.returnAt < 0 && !bud.task && !bud.dodge && !moving && tNow - bud.landT > 2.2) { delete bud.custom[bud.spot]; bud.hopAt = tNow; say(C.COPY.clawd.back, 1.6); }
    if (!away && !bud.greeted[bud.spot] && tNow > 1.6 && bud.hopAt < 0) { bud.greeted[bud.spot] = 1; say(line(bud.spot)); if (bud.spot === SP.finale) { bud.poseHold = 'love'; bud.poseUntil = tNow + 2.2; } }
    if (tNow < bud.danceUntil && tNow > bud.nextDance) { jump(11, 'happy', 0.4); bud.nextDance = tNow + 0.46; }
  }
  if (C.CV === 5 && bud.state !== 'held') ride(P, V);
  // 表情：拎着时张大眼睛，平时眨眼、看着指针
  let pose = 'c';
  const doze = bud.spot === N && bud.state === 'ground' && !bud.task && !bud.dodge && tNow - lastInput > 7 && tNow - bud.landT > 3;
  if (!doze) bud.zzz = false;
  if (bud.state === 'held') pose = 'up';
  else if (tNow < bud.poseUntil) pose = bud.poseHold;
  else if (doze) { pose = 'sleep'; if (!bud.zzz) { bud.zzz = true; say(C.COPY.clawd.sleep, 2.4); } }
  else {
    if (tNow > bud.blinkAt) { bud.blinkEnd = tNow + 0.13; bud.blinkAt = tNow + 2 + Math.random() * 3.5; }
    if (tNow < bud.blinkEnd) pose = 'blink';
    else if (lastPtr.x >= 0) { const sp = P.clone().project(camera), sx = (sp.x + 1) / 2 * VW; pose = lastPtr.x < sx - 70 ? 'l' : lastPtr.x > sx + 70 ? 'r' : 'c'; }
  }
  setPose(pose); wearUpdate(dt);
  // 落地压扁、起跳拉长；拎着的时候像钟摆一样晃。跳之前先蹲一下
  if (bud.hopAt > 0 && bud.state === 'ground' && !bud.dodge && !moving && bud.hopAt - tNow < 0.12) bud.sqv -= 38 * dt;
  bud.sqv += (-260 * bud.sq - 13 * bud.sqv) * dt; bud.sq += bud.sqv * dt;
  bud.tiltv += (-90 * bud.tilt - 7 * bud.tiltv) * dt; bud.tilt = clamp(bud.tilt + bud.tiltv * dt, -0.7, 0.7);
  const br = bud.state === 'ground' ? 0.015 * ambK * Math.sin(tNow * 2.3) : 0, sq = clamp(bud.sq, -0.35, 0.3);
  bud.body.scale.set(1 - sq * 0.6, 1 + sq + br, 1); bud.body.rotation.z = bud.state === 'held' ? bud.tilt : bud.tilt * 0.3;
  bud.stand.rotation.x = lerp(bud.stand.rotation.x, bud.state === 'ground' ? 0.5 : 0.06, 1 - Math.exp(-dt * 12)); bud.stand.scale.y = 1 + sq;
  // 看得见的位置比算出来的晚一点点（约 2 帧）：起步、停下、被纸推开时有个过渡，不会一下子换地方。高度不晚，脚不会陷进纸里
  const A = bud.at, ak = bud.state === 'held' || Math.hypot(A.x - P.x, A.z - P.z) > 9 ? 1 : 1 - Math.exp(-dt * 30); A.set(lerp(A.x, P.x, ak), P.y, lerp(A.z, P.z, ak));
  bud.g.position.copy(A); bud.g.rotation.order = 'YXZ'; bud.g.rotation.x = -LEAN(); bud.g.rotation.y = Math.atan2(camera.position.x - A.x, camera.position.z - A.z);
  const fy = surfaceY(A.x, A.z), ht = Math.max(0, P.y - fy), sk = 1 / (1 + ht * 0.12);
  bud.shadow.position.set(A.x, fy + 0.03, A.z - 0.3); bud.shadow.scale.set(6.2 * sk, 1, 2.0 * sk); bud.shadow.material.opacity = sk;
  // 气泡
  const b = bud.bubble;
  if (b.visible) {
    const t = tNow - bud.sayAt, k = t < 0.32 ? 1 + 2.2 * Math.pow(t / 0.32 - 1, 3) + 1.2 * Math.pow(t / 0.32 - 1, 2) : 1, fade = clamp(1 - (tNow - bud.sayUntil) / 0.3, 0, 1);
    const hh = 2.5 * Math.max(0.01, k); b.scale.set(hh * b.userData.aspect, hh, 1); b.material.opacity = fade;
    b.position.set(A.x, A.y + bud.hC * (1 + sq) + 0.9, A.z); if (fade <= 0) b.visible = false;
    const sd = bubbleSide(); if (sd !== bud.side) bubbleArt(sd);
  }
}

// ------------------------------------------------------------------ 主循环
let last = performance.now(), coverHint = 0;
// 画面慢了先分清是谁慢：js 算得慢（手机处理器）就先让影子隔帧更新，显卡画得慢才降清晰度。
// iPhone 省电模式会把画面锁在 30 帧，那时 js 很闲，不算慢，不降
function adapt(rawDt, work) {
  if (document.hidden) return;
  if (rawDt > 0.25) { if (C.CV !== 5 || ++quality.jam < 4 || rawDt > 2) return; rawDt = 0.25; quality.ema = Math.max(quality.ema, 0.1); } else quality.jam = 0; // 一两帧特别久多半是在编译；连着几帧都这样，就是真的画不动
  quality.ema += (rawDt - quality.ema) * 0.03; quality.work += (work - quality.work) * 0.03; quality.t += rawDt;
  const capped = quality.work < 0.45 * quality.ema && Math.abs(quality.ema - 1 / 30) < 0.003;
  // 有风景的那版画的东西多，旧手机（iPhone 12 这一档）要早一点让：第一次只看 1.5 秒，影子隔帧更新和降清晰度一起做。
  // 改清晰度要重新分配画布，会停一下，所以等纸都落下来再改
  if (C.CV === 5 && !quality.n && !SOFT) {
    if (!quality.want && quality.t > 1.5 && quality.ema > 1 / 45 && !capped) quality.want = quality.ema > 1 / 32 ? 0.7 : 0.82;
    if (quality.want) quality.slow = true;
    if (quality.want && !pagesMoving() && !intro.on) { quality.cap = quality.dpr = Math.max(1.25, quality.dpr * quality.want); quality.want = 0; quality.t = 0; quality.ema = 1 / 60; quality.n = 1; resize(); }
    return;
  }
  if (quality.t > 4 && quality.ema > 1 / 42 && !capped) {
    const cpu = quality.work > 0.6 * quality.ema;
    if (cpu) { if (!quality.slow) quality.slow = true; else if (quality.dpr > 1.5) { quality.cap = quality.dpr = Math.max(1.5, quality.dpr * 0.85); resize(); } } // 处理器慢，降清晰度帮不上多少，最多降到 1.5
    else if (quality.dpr > 1.1) { quality.cap = quality.dpr = Math.max(1, quality.dpr * 0.82); resize(); }
    else if (!quality.slow) quality.slow = true;
    else if (quality.dpr > 0.6 && !cpu) { quality.cap = quality.dpr = Math.max(0.6, quality.dpr * 0.8); resize(); }
    quality.t = 0; quality.ema = 1 / 60; quality.n++;
  } else if (quality.t > 8 && quality.ema < 1 / 56 && quality.n && !quality.up) { // 降过以后又一直很快（比如刚开始那几秒在编译）：回升一档，只回一次
    quality.up = 1; quality.t = 0; if (quality.dpr < quality.max - 0.05) { quality.cap = quality.dpr = Math.min(quality.max, quality.dpr / 0.82); resize(); } else quality.slow = SOFT;
  }
}
// 影子只在有东西变了的时候重画。每个投影的东西记下上次画影子时的位置矩阵、显没显示、形状的版本号（丝带、彩纸这类
// 位置不动、形状在变的也算），和那时比动过十万分之一以上就重画。以前只看位置矩阵：书签丝带晃、彩纸飘的时候形状在变、矩阵没变，
// 它们的影子要等别的东西动了才跟着更新一次，看起来一跳一跳地抖。
// 纸页的形状不在矩阵里，单独看它这一帧有没有改过
let casters = [], castersAt = -9, shadowWait = false;
const SM_I = [0, 1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14], SM_N = 17;
function visibleDeep(o) { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; }
function shapeOf(o, out) { // 形状：几何体编号、顶点版本；成批的（彩纸）再加上每片的位置版本和数量
  const g = o.geometry, p = g && g.attributes.position; out[13] = g ? g.id : -1; out[14] = p ? p.version : -1;
  out[15] = o.isInstancedMesh ? o.instanceMatrix.version : -1; out[16] = o.isInstancedMesh ? o.count : -1;
}
const _shape = new Float64Array(SM_N);
function shadowsDirty() {
  if (tNow - castersAt > 1.5) { castersAt = tNow; casters = []; scene.traverse((o) => { if (o.castShadow && (o.isMesh || o.isPoints)) casters.push(o); }); }
  for (const L of leaves) if (!L.cover && L.dirty) { if (SIG.check) SIG.shWhy = ['leaf', L.i]; return true; }
  for (const o of casters) {
    const m = o.userData.sm, v = visibleDeep(o); if (!m || (v ? 1 : 0) !== m[12]) { if (SIG.check) SIG.shWhy = ['vis', o.id]; return true; } if (!v) continue;
    const e = o.matrixWorld.elements; for (let i = 0; i < 12; i++) if (!(Math.abs(e[SM_I[i]] - m[i]) <= 1e-5 * (1 + Math.abs(m[i])))) { if (SIG.check) SIG.shWhy = ['mat', o.id, i, m[i], e[SM_I[i]]]; return true; }
    shapeOf(o, _shape); for (let i = 13; i < SM_N; i++) if (_shape[i] !== m[i]) { if (SIG.check) SIG.shWhy = ['shape', o.id, i, m[i], _shape[i]]; return true; }
  }
  return false;
}
function shadowSnap() { for (const o of casters) { const m = o.userData.sm || (o.userData.sm = new Float64Array(SM_N)), e = o.matrixWorld.elements; for (let i = 0; i < 12; i++) m[i] = e[SM_I[i]]; m[12] = visibleDeep(o) ? 1 : 0; shapeOf(o, m); } }

// 画面没变就不重画：把这一帧会影响画面的东西记成一串数——相机、画布大小、每个看得见的物体的位置矩阵、材质的颜色和透明度、
// 贴图和形状的版本号、着色器参数、灯光——跟上一次真正画的时候逐个比较。完全一样就跳过这一帧，屏幕上留着的还是同一张图。
// 加 ?nosig 可以关掉这个判断（对比耗电用）
const SIG = { cur: new Float64Array(16384), prev: new Float64Array(16384), n: 0, pn: -1, diff: true, on: !Q.has('nosig'), skipped: 0, drawn: 0, check: Q.has('sigcheck'), stale: 0, staleAt: -1, hash: 0 };
function sp(v) {
  const i = SIG.n++;
  if (i >= SIG.cur.length) { const a = new Float64Array(SIG.cur.length * 2), b = new Float64Array(SIG.cur.length * 2); a.set(SIG.cur); b.set(SIG.prev); SIG.cur = a; SIG.prev = b; }
  // 差别小于百万分之一（比如一个平滑过渡最后那点永远到不了的尾巴）看不出来，不算变。比的是上一次真正画的时候，所以慢慢累积的变化不会漏
  const p = SIG.prev[i];
  SIG.cur[i] = v; if (!SIG.diff && p !== v && !(Math.abs(p - v) <= 1e-6 * (1 + Math.abs(p)))) { SIG.diff = true; if (SIG.check) { SIG.why = [sigObj ? (sigObj.name || sigObj.type) + '#' + sigObj.id : 'top', i - sigBase, SIG.prev[i], v]; } }
}
function spV(v) {
  if (v === null || v === undefined) return sp(-1);
  if (typeof v === 'number') return sp(v);
  if (typeof v === 'boolean') return sp(v ? 1 : 0);
  if (v.isTexture) { sp(v.id); return sp(v.version); }
  if (v.isColor) { sp(v.r); sp(v.g); return sp(v.b); }
  if (v.isVector2) { sp(v.x); return sp(v.y); }
  if (v.isVector3) { sp(v.x); sp(v.y); return sp(v.z); }
  if (v.isVector4 || v.isQuaternion) { sp(v.x); sp(v.y); sp(v.z); return sp(v.w); }
  if (v.isMatrix3 || v.isMatrix4) { const e = v.elements; for (let i = 0; i < e.length; i++) sp(e[i]); return; }
  if (Array.isArray(v) || ArrayBuffer.isView(v)) { for (let i = 0; i < v.length; i++) spV(v[i]); return; }
}
const SIG_TEX = ['map', 'alphaMap', 'emissiveMap', 'normalMap', 'bumpMap', 'aoMap', 'lightMap', 'specularMap'];
function spMat(m) {
  sp(m.id); sp(m.version); sp(m.opacity); sp(m.visible ? 1 : 0); sp(m.alphaTest);
  if (m.color) spV(m.color); if (m.emissive) { spV(m.emissive); sp(m.emissiveIntensity); }
  if (m.rotation !== undefined) sp(m.rotation); if (m.size !== undefined) sp(m.size); if (m.normalScale) spV(m.normalScale);
  if (m.userData.foil) { sp(foilTilt.value.x); sp(foilTilt.value.y); }
  for (const k of SIG_TEX) { const t = m[k]; if (t) { sp(t.id); sp(t.version); spV(t.offset); spV(t.repeat); sp(t.rotation); } }
  if (m.uniforms) for (const k in m.uniforms) spV(m.uniforms[k].value);
}
function spGeo(g) { sp(g.id); const a = g.attributes; for (const k in a) sp(a[k].version); if (g.index) sp(g.index.version); sp(g.drawRange.start); sp(g.drawRange.count); }
let sigObj = null, sigBase = 0;
function sigVisit(o) {
  sigObj = o; sigBase = SIG.n; sp(o.id);
  if (o.isLight) { spV(o.matrixWorld); spV(o.color); sp(o.intensity); if (o.groundColor) spV(o.groundColor); return; }
  if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite)) return;
  spV(o.matrixWorld); sp(o.renderOrder); sp(o.layers.mask);
  if (o.isSprite) spV(o.center);
  if (o.isInstancedMesh) { sp(o.count); sp(o.instanceMatrix.version); if (o.instanceColor) sp(o.instanceColor.version); }
  const m = o.material; if (Array.isArray(m)) for (const x of m) spMat(x); else if (m) spMat(m);
  if (o.geometry) spGeo(o.geometry);
}
function sceneChanged() { // 返回 true：和上一次画的不一样
  SIG.n = 0; SIG.diff = false; sigObj = null; sigBase = 0;
  spV(camera.matrixWorld); spV(camera.projectionMatrix); sp(VW); sp(CH); sp(renderer.getPixelRatio()); sp(renderer.toneMappingExposure);
  for (const r of reveal) sp(r.value); for (const r of edgeReveal) sp(r.value); if (desk.uni) { spV(desk.uni.tint.value); spV(desk.uni.far.value); spV(desk.uni.edge.value); }
  scene.traverseVisible(sigVisit); sigObj = null; sp(soak ? 1 : 0); if (glass) glass.sig(sp); if (desk.vista) desk.vista.sig(sp);
  if (SIG.n !== SIG.pn) SIG.diff = true;
  return SIG.diff;
}
// 检查用：整张画面算一个指纹
let pixBuf = null;
function pixHash() { const gl = renderer.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight; if (!pixBuf || pixBuf.length !== w * h * 4) pixBuf = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixBuf); let a = 2166136261; for (let i = 0; i < pixBuf.length; i += 3) a = Math.imul(a ^ pixBuf[i], 16777619); return a >>> 0; }
function sigCommit() { const t = SIG.prev; SIG.prev = SIG.cur; SIG.cur = t; SIG.pn = SIG.n; }
let odd = 0;
function sim(dt) {
  tNow += dt;
  while (queue.length && queue[0].at <= tNow) { const q = queue.shift(); flip(q.L, q.dir); }
  // 纸大约每 1/240 秒算一步，步子微调到正好走完这一帧。以前剩下的零头留到下一帧，有时走 3 步、有时走 5 步，翻页忽快忽慢。
  // 一帧最多补 25 毫秒：卡了一下时纸慢半拍，不会越补越卡
  const span = Math.min(dt, 0.025), k = Math.max(1, Math.round(span * 240)); for (let i = 0; i < k; i++) stepLeaves(span / k);
  // 合着的时候，封面隔一会儿轻轻掀一下
  if (nTurned === 0 && !dragState && tNow - lastInput > 2.5 && Math.abs(leaves[0].wb) < 0.01 && leaves[0].tb < 0.01) { coverHint += dt; if (coverHint > 3.2) { coverHint = 0; leaves[0].wb = 2.2; } } else coverHint = 0;
  ambUpdate(dt); if (rig) rig.update(dt, tNow, sceneN(), tNow - lastInput < 12 && !CALM && !Q.has('bake'), flame.list.length ? flame.list.filter((f) => f.on).length / flame.list.length : 1, Math.hypot(haul.px, haul.pz)); else desk.light(hemi, sun); layout(dt); updatePieces(dt); for (const o of stuck) placeStuck(o, dt); scrap.update(openK); ribbonUpdate(dt); desk.update(dt, leaves[0].tb < 0.5 ? -1 : leaves[N - 1].tb > PI - 0.5 ? 1 : 0); props?.update(dt);
  screenUpdate(dt, spreadPhi(SP.screen) > 0.4 * PI); flameUpdate(dt, spreadPhi(SP.wish) > 0.5 * PI); confUpdate(dt, nTurned === SP.finale || nTurned === SP.launch); buddyUpdate(dt);
  laughUpdate(dt); phoneUpdate(dt); keynoteUpdate(dt); tray.update(dt, nTurned, tNow, cam.cur.yaw); liquid.update(dt, nTurned, tNow, ambK); liquidTouch(); sceneUpdate();
  if (desk.vista) { const s = dragState; if (s && s.kind === 'pending' && pointers.size === 1 && tNow - s.t0 > 0.36 && !intro.on && (s.hit.leaf || s.hit.tab || s.hit.ribbon) && !s.hit.piece) haulStart(s, { clientX: s.lx, clientY: s.ly }); haulUpdate(dt); }
  updateCamera(dt); bookUpdate(dt); hoverUpdate(); foilUpdate(dt, tilt, foilPtr, VW, VH);
}
// 不发烫：120 赫兹的屏也只画 60 帧；停手 4 秒、书上没东西在动，降到 30 帧；停手半分钟降到 20 帧。
// 一碰屏幕、翻页、Clawd 跳起来，马上回到 60 帧
let lastDraw = -1e9, busyT = 0;
function busyNow() {
  const c = cam.cur;
  return pagesMoving() || !!dragState || intro.on || desk.busy() || props?.busy() || (bud.g && bud.state !== 'ground') || hoverEv !== null || (glass && glass.busy()) ||
    Math.abs(c.yaw - cam.yaw) + Math.abs(c.pitch - cam.pitch - cam.tilt) + Math.abs(c.zoom - cam.zoom) + Math.abs(c.tx - cam.tx) > 2e-3;
}
// 水珠透出来的画面：这一帧先把别的都画好，再把水珠那一块屏幕复制到一张贴图里，水珠按透镜的样子去取，
// 所以透出来的纸、字、影子和周围一模一样。复制失败（个别浏览器不允许从画布复制）就退回用页面贴图
const grab = { soft: { value: null }, sr: { value: new THREE.Vector4(0, 0, 1, 1) }, sz: { value: new THREE.Vector2(1, 1) }, silk: C.CV === 5, tex: { value: null }, res: { value: new THREE.Vector2(1, 1) }, on: { value: 0 }, w: 0, h: 0, bad: false, checks: 3, pts: [], v: new THREE.Vector3(), rect: [0, 0, 0, 0] };
// 把画面上 (x0,y0)-(x1,y1) 这一块（画布像素，左下角为原点）复制到 grab.tex 的同一位置。失败返回 false，以后不再试
function copyRect(x0, y0, x1, y1, soft) {
  if (grab.bad) return false;
  const gl = renderer.getContext(), BW = gl.drawingBufferWidth, BH = gl.drawingBufferHeight;
  if (BW <= 0 || BH <= 0) return true;
  if (grab.w !== BW || grab.h !== BH) {
    grab.tex.value?.dispose(); const t = new THREE.FramebufferTexture(BW, BH); t.minFilter = t.magFilter = THREE.LinearFilter;
    grab.tex.value = t; grab.w = BW; grab.h = BH; grab.res.value.set(BW, BH); renderer.initTexture(t);
  }
  const px0 = clamp(Math.floor(x0), 0, BW), py0 = clamp(Math.floor(y0), 0, BH), px1 = clamp(Math.ceil(x1), 0, BW), py1 = clamp(Math.ceil(y1), 0, BH);
  grab.rect = [px0, py0, px1 - px0, py1 - py0]; if (px1 <= px0 || py1 <= py0) return true;
  if (grab.checks > 0) while (gl.getError() !== gl.NO_ERROR) {}
  renderer.state.bindTexture(gl.TEXTURE_2D, renderer.properties.get(grab.tex.value).__webglTexture);
  gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, px0, py0, px0, py0, px1 - px0, py1 - py0);
  if (soft) { // 按钮条后面那一小块另存一份，逐级缩小：玻璃里的柔化从小图里取，又匀又省
    const w = px1 - px0, h = py1 - py0, tw = Math.ceil(w / 64) * 64, th = Math.ceil(h / 64) * 64; let t = grab.soft.value;
    if (!t || t.image.width < w || t.image.height < h) { t?.dispose(); t = new THREE.FramebufferTexture(Math.max(tw, t ? t.image.width : 0), Math.max(th, t ? t.image.height : 0)); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; grab.soft.value = t; renderer.initTexture(t); }
    renderer.state.bindTexture(gl.TEXTURE_2D, renderer.properties.get(t).__webglTexture); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, px0, py0, w, h); gl.generateMipmap(gl.TEXTURE_2D); grab.sr.value.set(px0, py0, t.image.width, t.image.height); grab.sz.value.set(w, h);
  }
  renderer.state.unbindTexture();
  if (grab.checks > 0) { grab.checks--; if (gl.getError() !== gl.NO_ERROR) { grab.bad = true; return false; } } // 头几次查一下有没有出错，之后不再查（查一次要等显卡）
  return true;
}
// 水珠：只复制水珠（连影子）所在的那一块
function grabScreen() {
  if (grab.bad) return false;
  const gl = renderer.getContext(), BW = gl.drawingBufferWidth, BH = gl.drawingBufferHeight;
  let x0 = 1, y0 = 1, x1 = -1, y1 = -1, behind = false;
  for (const p of liquid.corners(grab.pts)) { grab.v.copy(p).project(camera); if (grab.v.z > 1) behind = true; x0 = Math.min(x0, grab.v.x); x1 = Math.max(x1, grab.v.x); y0 = Math.min(y0, grab.v.y); y1 = Math.max(y1, grab.v.y); }
  if (!grab.pts.length) return true;
  if (behind) { x0 = y0 = -1; x1 = y1 = 1; }
  const pad = 16;
  return copyRect((x0 * 0.5 + 0.5) * BW - pad, (y0 * 0.5 + 0.5) * BH - pad, (x1 * 0.5 + 0.5) * BW + pad, (y1 * 0.5 + 0.5) * BH + pad);
}
// 画一帧：先画书和桌面（第 0 层），要的话再复制屏幕、叠一层水珠（第 1 层），最后画界面玻璃
let glass = null, ground = '', floor = '', soak = null;
// 有的着色器要到第一次真的画出来才做完：闲下来时把水珠先画一遍，紧接着就被这一帧的画面盖掉，看不出来
function soakDraw() {
  const ms = soak, keep = []; soak = null;
  for (const m of ms) { for (let o = m; o; o = o.parent) { keep.push([o, o.visible]); o.visible = true; } keep.push([m, null, m.frustumCulled]); m.frustumCulled = false; }
  const nu = renderer.shadowMap.needsUpdate; renderer.shadowMap.needsUpdate = false;
  camera.layers.set(LIQ_LAYER); renderer.render(scene, camera); camera.layers.set(0); renderer.shadowMap.needsUpdate = nu;
  for (const [o, v, c] of keep.reverse()) if (v === null) o.frustumCulled = c; else o.visible = v;
}
function draw(withGlass = true) {
  if (soak) soakDraw();
  scene.matrixWorldAutoUpdate = false; renderer.render(scene, camera);
  if (liquid && liquid.drawing()) {
    grab.on.value = grabScreen() ? 1 : 0;
    const ac = renderer.autoClear; renderer.autoClear = false; renderer.shadowMap.needsUpdate = false;
    camera.layers.set(LIQ_LAYER); renderer.render(scene, camera); camera.layers.set(0); renderer.autoClear = ac;
  }
  scene.matrixWorldAutoUpdate = true;
  if (withGlass && glass) glass.draw(copyRect); // 最后画界面的玻璃（按钮条、提示），透出的是已经画好的书和水珠
}
// 屏幕按固定的节拍换画面，浏览器报的时间却会早一点、晚一点。照着报的时间走，动作会一快一慢；
// 这里按平均的节拍走，差出来的零头分到后面几帧补上，总时间不变
let beat = 1 / 60, owe = 0;
function even(raw) {
  const n = Math.round(raw / beat); if (raw > 0.07 || n < 1) { owe = 0; return raw; }
  const e = raw / n - beat; if (Math.abs(e) > beat * 0.35) { beat = raw; owe = 0; return raw; }
  beat += e * 0.05; owe += raw - n * beat; const fix = owe * 0.1; owe -= fix; return n * beat + fix;
}
function frame(now) {
  if (halted) return; requestAnimationFrame(frame);
  if (document.hidden) { last = now; return; }
  const calm = tNow - lastInput > 4 && tNow - busyT > 0.8, gapMin = calm ? (tNow - lastInput > 30 ? 48 : 31) : 12;
  if (now - lastDraw < gapMin) return;
  lastDraw = now;
  const raw = (now - last) / 1000, dt = clamp(even(raw), 0, 0.05); last = now; const t0 = performance.now();
  sim(dt); if (desk.vista) { const g = desk.vista.under ? 'grass' : 'snow'; if (g !== ground) document.body.dataset.ground = ground = g; const f = desk.vista.floor; if (f !== floor) { document.documentElement.style.setProperty('--floor', floor = f); document.querySelector('meta[name=theme-color]')?.setAttribute('content', f); } } // 底色：手机转屏时画面还没铺满的地方会露出来 // 按钮条的颜色跟着后面真正看到的风景换
  if (glass) glass.update(dt, VW, CH, UNDER.t); const t1 = performance.now();
  scene.updateMatrixWorld();
  const extSh = renderer.shadowMap.needsUpdate; if (extSh) castersAt = -9;
  const want = shadowWait || extSh || shadowsDirty(), go = want && (!quality.slow || !(odd++ & 1)); if (busyNow()) busyT = tNow;
  shadowWait = want && !go; renderer.shadowMap.needsUpdate = go;
  // 大图盖住整本书 0.45 秒以后（淡入做完了）不再画书；画面和上一次画的一样也不画
  const covered = lbAt >= 0 && tNow - lbAt > 0.45, changed = !SIG.on || (covered ? false : sceneChanged()) || go, same = covered || !changed; // 指纹每帧都要记，提交的才是这一帧的
  if (!same) { draw(); sigCommit(); SIG.drawn++; SIG.lastGo = go; if (SIG.check) { SIG.hash = pixHash(); SIG.ref = pixBuf.slice(); } } else { SIG.skipped++; renderer.shadowMap.needsUpdate = false; shadowWait = shadowWait || go; }
  if (same && !covered && SIG.check) { draw(); if (pixHash() !== SIG.hash) { let nd = 0, mx = 0; if (SIG.ref) for (let i = 0; i < pixBuf.length; i++) { const d = Math.abs(pixBuf[i] - SIG.ref[i]); if (d) { nd++; if (d > mx) mx = d; } } SIG.stale++; SIG.staleAt = tNow; (SIG.log = SIG.log || []).push([+tNow.toFixed(2), nTurned, +ambK.toFixed(3), nd, mx]); } } // 记下差了几个通道值、最大差多少 // ?sigcheck：跳过的帧也画一遍，和上一次画的比，不一样就说明漏记了什么
  if (go && !same) shadowSnap();
  const t2 = performance.now(); feed(); const t3 = performance.now();
  quality.f = { sim: t1 - t0, draw: t2 - t1, feed: t3 - t2, sh: go && !same, same }; // 给测速脚本看
  if (!calm) adapt(raw, (t3 - t0) / 1000); // 自己降的帧不算慢
}

// ------------------------------------------------------------------ 启动
const mark = (k) => performance.mark('book:' + k); // 开机每一步的时间，测速脚本和开发者工具里都看得到
export const started = (async function start() {
  mark('start');
  resize();
  await loadAll();
  // 回忆桌面（定样，?desk=memory）：拍立得用内容里的合照换几种裁法，字取合照页、发布会页里写好的
  if (desk.P.memory && IMG.photo) {
    const P = B.pages?.photo || {}, sp = P.specs || [], cr = B.photoCrops || {}, sl = B.pages?.launch?.slides || [], pair = (a, b) => [a, b].filter(Boolean);
    desk.setMemories([
      { img: IMG.photo, crop: cr.polaroid, text: P.lightbox?.title || P.title },
      { img: IMG.photo, crop: null, text: P.sub },
      { img: IMG.photo, crop: cr.detail, text: P.title },
      { ticket: pair(sp[1]?.[1], sp[0]?.[1]) },
      { note: P.caption || P.sub },
      { ticket: pair(sl[3]?.[0], sl[3]?.[1]) },
    ]);
  }
  mark('pics'); setProg(34, tx('正在装订书页……', 'Binding the pages…'));
  for (let i = 0; i < N; i++) { leaves.push(new Leaf(i)); setProg(34 + Math.round((i + 1) / N * 24)); await breathe(); }
  mark('pages'); setProg(58, tx('正在准备立体件……', 'Folding the pop-ups…'));
  const pieceSpecs = await C.buildPiecesAsync(IMG, async (k) => { setProg(58 + Math.min(18, Math.round(k * 0.85))); await breathe(); });
  readSmall(pieceSpecs.map((s) => s.front)); await breathe();
  for (let i = 0; i < pieceSpecs.length; i++) {
    const spec = pieceSpecs[i], p = new Piece(spec); pieces.push(p); pieceById[spec.id] = p;
    setProg(76 + Math.round((i + 1) / Math.max(1, pieceSpecs.length) * 12));
    await breathe();
  }
  mark('pieces'); setProg(89, tx('正在摆放细节……', 'Adding the details…'));
  { const D = C.buildDecals(); readSmall(D.map((d) => d.canvas)); for (const d of D) makeDecal(d); }
  await breathe();
  for (const d of C.buildStuck(IMG)) makeStuck(d);
  await breathe();
  if (C.CV >= 4) buildTome(); else if (C.CV) buildRelief();
  scrap = buildScrap({ root, leaves, leafPoint, texOf, img: IMG, W, D, TH2 });
  await breathe();
  ribbonInit();
  const mon = pieceById.monitor, S = C.MONITOR_SCREEN, cw = mon.spec.wcm - mon.spec.padcm * 2;
  scr.mesh = new THREE.Mesh(new THREE.PlaneGeometry(S.w, S.h), new THREE.MeshBasicMaterial({ map: scr.tex, toneMapped: false }));
  scr.mesh.position.set(S.x0 + S.w / 2 - cw / 2, mon.hC - S.y0 - S.h / 2, 0.012); mon.hinge.add(scr.mesh);
  { const kp = pieceById.keynote, K = C.KEYNOTE; kn.mesh = new THREE.Mesh(new THREE.PlaneGeometry(K.sx, K.sy), new THREE.MeshBasicMaterial({ map: kn.tex, toneMapped: false })); kn.mesh.position.set(0, kp.hC - (K.h - K.sy) / 2 - K.sy / 2, 0.012); kp.hinge.add(kn.mesh); keynoteDraw(); }
  tray = buildTray({
    root, leaves, leafPoint, texOf, spreadPhi, pieces, bud, paper: TH2,
    tick: (v) => sfx.flap({ size: v, up: false }), recast: () => { renderer.shadowMap.needsUpdate = true; }, // 揭起来的贴纸要有影子
    stickers: IMG.stickers || [],
    pageStickers: decorState.pageStickers,
    pinOnDrag: Q.has('studio'),
    onPin: (b) => {
      keepLasers();
      if (parent !== window && b.placed) {
        try { parent.postMessage({ type: 'stickerMoved', id: b.id, spread: b.spread, x: +b.x.toFixed(2), z: +b.z.toFixed(2) }, '*'); } catch (e) {}
      }
    },
  });
  // 桌上的信封和镭射贴纸张。收卡的人从这里揭下来贴的，记在这台设备上，下次打开还在；工作室预览和录制不记
  if (!desk.P.memory) {
    const memo = !Q.has('studio') && !Q.has('bake') && !Q.has('shot'), key = 'card-lasers:' + [Q.get('book') || '', B.lang || '', [...location.hash].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)].join(':');
    const mine = () => tray.bodies.filter((b) => b.placed && /^desk:/.test(b.id));
    keepLasers = () => { if (memo) try { localStorage.setItem(key, JSON.stringify(mine().map((b) => ({ id: b.id, spread: b.spread, x: +b.home[0].toFixed(2), z: +b.home[1].toFixed(2), rot: +b.home[2].toFixed(2) })))); } catch (e) { /* 存不了就不存 */ } };
    props = buildProps({
      desk, texOf, sound: (o) => sfx.flap(o), recast: () => { renderer.shadowMap.needsUpdate = true; }, spot: freeSpot,
      onTake: ({ laser, x, z, rot }) => { const b = tray.addPlaced({ id: 'desk:' + laser, src: 'laser:' + laser, spread: nTurned, x, z, rot, scale: 1 }, { laser }); if (b) tray.land(b); sfx.flap({ size: 0.16, up: false }); keepLasers(); },
      onReturn: (laser) => { tray.removePlaced('desk:' + laser); keepLasers(); },
    });
    let old = []; if (memo) try { old = JSON.parse(localStorage.getItem(key) || '[]') || []; } catch (e) { /* 读不了就当没有 */ }
    old = old.filter((o) => o && /^desk:/.test(o.id) && LASER.includes(o.id.slice(5)) && o.spread > 0 && o.spread < N);
    for (const o of old) tray.addPlaced({ ...o, scale: 1 }, { laser: o.id.slice(5) }); props.take(old.map((o) => o.id.slice(5)));
  }
  function loadImgSimple(src) {
    if (/^laser:/.test(src)) return Promise.resolve({ laser: src.slice(6) }); // 内置镭射贴纸，现画
    const resolved = (typeof window !== 'undefined' && window.__STICKER_MAP && window.__STICKER_MAP[src]) || src;
    return new Promise((res) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => res(im); im.onerror = () => res(null); im.src = resolved; });
  }
  function applyDecor(d = {}) {
    if (typeof d.flags === 'boolean') decorState.flags = d.flags;
    if (typeof d.props === 'boolean') decorState.props = d.props;
    if (typeof d.mascot === 'boolean') decorState.mascot = d.mascot;
    if (typeof d.pageStickers === 'boolean') decorState.pageStickers = d.pageStickers;
    desk.setDecor({ flags: decorState.flags, props: decorState.props });
    tray.setPageStickers(decorState.pageStickers);
    if (bud.g) { bud.g.visible = decorState.mascot; bud.shadow.visible = decorState.mascot; if (!decorState.mascot) bud.bubble.visible = false; }
    for (const o of stuck) if (o.tape) { o.m.visible = o.mb.visible = decorState.props; }
    $('#cmMascot')?.classList.toggle('on', decorState.mascot);
    $('#cmMinimal')?.classList.toggle('on', !decorState.props && !decorState.flags);
    renderer.shadowMap.needsUpdate = true;
  }
  // 独立打开书本时的 Clawd 菜单绑定（自动适配英文版）
  if (B.lang === 'en') {
    document.documentElement.lang = 'en';
    if ($('#mic')) $('#mic').textContent = 'Blow with mic';
    if ($('#lbClose')) $('#lbClose').textContent = 'Tap to close';
    const rotEl = $('#rot'); if (rotEl) rotEl.lastChild.textContent = 'Rotate for a larger book';
  }
  if (clawdMenu) {
    const en = B.lang === 'en';
    if (en) {
      $('#cmPoke').textContent = 'Demo page';
      $('#cmMascot').textContent = 'Mascot';
      $('#cmMinimal').textContent = 'Minimal desk';
      if ($('#cmAuto')) $('#cmAuto').textContent = 'Auto-flip';
      if ($('#cmFull')) $('#cmFull').textContent = 'Fullscreen';
      const lbl = clawdMenu.querySelector('.cm-lbl');
      if (lbl) lbl.textContent = 'Accessory';
      const wMap = { '': 'Auto', phones: 'Phones', beanie: 'Beanie', shades: 'Shades', party: 'Party', nightcap: 'Cap', cape: 'Magic cape', none: 'None' };
      $('#cmWears').querySelectorAll('button').forEach((b) => { if (wMap[b.dataset.w]) b.textContent = wMap[b.dataset.w]; });
    }
    // 按页记：在哪一页选的就只算那一页（配饰、显示桌宠、极简桌面），没动过的页照书本身的设置。
    // 记在这台设备上，下次打开还在；工作室预览和录制（?studio、?bake）不记
    const full = { flags: decorState.flags, props: decorState.props, pageStickers: decorState.pageStickers };
    const def = { w: B.buddyWear || '', mascot: decorState.mascot, minimal: !full.flags && !full.props };
    if (def.minimal) Object.assign(full, { flags: true, props: true, pageStickers: true });
    const useMem = !Q.has('studio') && !Q.has('bake');
    const memKey = 'card-menu:' + [Q.get('book') || '', B.lang || '', [...location.hash].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)].join(':');
    let mem = {}; if (useMem) try { mem = JSON.parse(localStorage.getItem(memKey) || '{}') || {}; } catch (e) {}
    const memGet = (n) => ({ ...def, ...mem[n] });
    const memSet = (k, v) => {
      if (!useMem) return; const n = nTurned, o = { ...mem[n] }; if (v === def[k]) delete o[k]; else o[k] = v;
      if (Object.keys(o).length) mem[n] = o; else delete mem[n];
      try { localStorage.setItem(memKey, JSON.stringify(mem)); } catch (e) {}
    };
    const chips = (w) => $('#cmWears').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x.dataset.w === w));
    if (useMem) pageMem = {
      apply(n) {
        const s = memGet(n); bud.wearPin = s.w || null; chips(s.w); // 「自动」交给每页自己的配饰，Clawd 落地后再戴
        const d = { mascot: s.mascot, ...(s.minimal ? { flags: false, props: false, pageStickers: false } : full) };
        if (Object.keys(d).some((k) => decorState[k] !== d[k])) applyDecor(d);
      },
    };
    const showMascot = () => { if (!decorState.mascot) { applyDecor({ mascot: true }); memSet('mascot', true); } };
    $('#cmPoke').onclick = () => { showMascot(); toggleClawdMenu(false); buddyPoke(); };
    $('#cmWears').onclick = (e) => {
      const b = e.target.closest('button[data-w]'); if (!b) return;
      showMascot(); setBuddyWear(b.dataset.w); chips(b.dataset.w); memSet('w', b.dataset.w);
    };
    $('#cmMascot').onclick = () => { applyDecor({ mascot: !decorState.mascot }); memSet('mascot', decorState.mascot); };
    $('#cmMinimal').onclick = () => {
      const toMin = decorState.props || decorState.flags;
      applyDecor(toMin ? { flags: false, props: false, pageStickers: false } : full); memSet('minimal', toMin);
    };
    if ($('#cmAuto')) $('#cmAuto').onclick = () => { setAutoFlip(!autoTimer); if (autoTimer) toggleClawdMenu(false); };
    if ($('#cmFull')) {
      if (!document.documentElement.requestFullscreen) $('#cmFull').style.display = 'none';
      else $('#cmFull').onclick = () => { toggleClawdMenu(false); toggleFullscreen(); };
    }
  }
  if (Array.isArray(B.placedStickers) && B.placedStickers.length) {
    await Promise.all(B.placedStickers.map(async (item) => { const im = await loadImgSimple(item.src); if (im) tray.addPlaced(item, im); }));
  }
  await breathe();
  liquid = buildLiquid({ root, leaves, spreadPhi, leafPoint, paper: TH2, screen: grab, ptr: lastPtr, pageTex: leaves[SP.launch - 1].meshes[1].material.map, pageTexR: leaves[SP.launch].meshes[0].material.map });
  // 界面玻璃：加 ?noglass 可以换回 CSS 的 backdrop-filter（对比用）
  if (!Q.has('noglass')) { glass = buildGlass({ renderer, grab, tilt, ptr: lastPtr }); glass.setOn(true); }
  flameInit(pieceById.cake); buddyInit(); applyDecor();
  if (B.buddyWear) { setBuddyWear(B.buddyWear); $('#cmWears')?.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x.dataset.w === B.buddyWear)); }
  await breathe();
  const n0 = parseInt(Q.get('n') || '0', 10); jumpTo(n0, true);
  if (Q.has('yaw')) cam.yaw = cam.cur.yaw = parseFloat(Q.get('yaw')); if (Q.has('pitch')) cam.pitch = cam.cur.pitch = parseFloat(Q.get('pitch'));
  layout(); desk.settle(n0 === 0 ? -1 : n0 === N ? 1 : 0); desk.mood(n0, 1, true); moodN = n0; if (rig) rig.snap(n0); else desk.light(hemi, sun); onSpread(nTurned); { const sp = homeOf(nTurned); bud.spot = nTurned; bud.hopAt = -1; bud.p.set(sp[0], surfaceY(sp[0], sp[1]), sp[1]); }
  cam.cur.tx = cam.tx = nTurned === 0 ? shutX() : nTurned === N ? -shutX() : 0; ui.shift = shiftY(); cam.cur.dist = fitDist();
  await testBitmap(); if (desk.vista) { desk.vista.bitmap = bitmapOK; desk.vista.busy = () => pagesMoving() || pointers.size > 0; }
  mark('placed'); if (desk.vista) await Promise.race([desk.vista.ready(n0), new Promise((r) => setTimeout(r, 8000))]);
  mark('plate'); setProg(95, tx('准备翻开……', 'Almost ready…'));
  // 先只上传当前这一页（以及下一页）要用的图，其余的进书以后每帧上传一张，避免首次打开卡死
  { const now = [...TODO].filter((h) => h.sp === n0 || (n0 === 0 && h.sp === 1 && /^face/.test(h.key))); await Promise.all(now.map(want)); for (const h of now) { TODO.delete(h); upload(h); await breathe(); } }
  { const nowGpu = [...GPU_Q].filter((x) => Math.abs(x.sp - n0) <= 1); for (const item of nowGpu) { GPU_Q.delete(item); renderer.initTexture(item.t); await breathe(); } }
  mark('upload'); if (!Q.has('nopre')) {
    if (renderer.compileAsync) await renderer.compileAsync(scene, camera); else renderer.compile(scene, camera); // 只编译当前可见材质，不一次性强行上传全书隐藏贴图
    mark('compile'); renderer.setViewport(0, 0, 2, 2); renderer.render(scene, camera); mark('render'); resize(); mark('resize');
  }
  setProg(100, tx('准备好了', 'Ready'));
  if (!Q.has('bake') && !Q.has('shot') && !window.__virt?.on && $('#prog')) { const left = window.__bindRush?.(C.CV === 5 ? 320 : 800) || 0; if (left > 30) await new Promise((r) => setTimeout(r, left)); } // 让封面合完，最多多等 0.8 秒
  for (let s = 0; s <= N; s++) reveal[s].value = s === n0 ? 1 : 0;
  if (n0) { for (const p of pieces) if (p.spread === n0 && p.trig) p.u = 1; }
  if (n0 === 0 && !Q.has('bake') && !matchMedia('(prefers-reduced-motion: reduce)').matches) startIntro();
  bookUpdate(0); $('#loading').classList.add('done'); setTimeout(() => $('#loading')?.remove(), 700); /* 留着的话，Safari 会一直拿这层全屏的底色去染状态栏和工具栏 */ document.body.classList.add('ready');
  window.__book = { hwshade: HWSHADE, foley, startIntro, busyNow: () => { const c = cam.cur; return { pages: pagesMoving(), drag: !!dragState, intro: intro.on, bud: bud.state, hover: hoverEv !== null, cam: +(Math.abs(c.yaw - cam.yaw) + Math.abs(c.pitch - cam.pitch - cam.tilt) + Math.abs(c.zoom - cam.zoom) + Math.abs(c.tx - cam.tx)).toFixed(4), idle: +(tNow - lastInput).toFixed(1), busy: +(tNow - busyT).toFixed(1) }; }, THREE, renderer, scene, camera, desk, props, tray, liquid, music, tilt, kn, lg, laughNow, nextSlide, step: (sec) => { for (let t = 0; t < sec; t += 1 / 60) sim(1 / 60); renderer.shadowMap.needsUpdate = true; scene.updateMatrixWorld(); draw(); }, grab, SIG, amb: () => ambK, glass: () => glass, jumpTo, next, prev, leaves, pieces, cam, burst: () => burst(pieceById.gift, 70), pieceAction: (id) => pieceAction(pieceById[id]), flame, bud, homeOf, buddyPoke, say, quality, setBlow: (v) => { blowHold = v; }, stuck, ribbon: () => ribbon, pick: (x, y) => Object.keys(pick({ clientX: x, clientY: y })), pf, ribbonTail: () => ribbon.pts.slice(RIB.NP).map((p) => { const v = root.localToWorld(p.clone()).project(camera); return [Math.round((v.x + 1) / 2 * VW), Math.round((1 - v.y) / 2 * VH)]; }), ready: true };
  renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  requestAnimationFrame((t) => { last = t; frame(t); });
  window.__book.ready = true; if (Q.has('bake')) bake(); else setTimeout(() => foley.fetch(), LATE ? 1500 : 0); // 声音文件等书出现以后再取
  if (LATE) sharpen();
  { const calm = () => { if (pagesMoving() || pointers.size || tNow - lastInput < 1.2) return void setTimeout(calm, 500); if (!calm.water && liquid) { calm.water = 1; const eye = camera.clone(); eye.layers.set(LIQ_LAYER); for (const m of liquid.meshes) renderer.compile(m, eye, scene); soak = liquid.meshes; return void setTimeout(calm, 300); } if ((calm.pix ??= 0) < 5 && window.PIX && nTurned !== SP.screen) { window.PIX.render([1.2, 2.4, 3.6, LEAD - 0.05, LEAD + 0.3][calm.pix++]); return void setTimeout(calm, 260); } if (!sfx.ctx) try { sfx.warm(); } catch (e) { /* 等第一次点击再说 */ } }; setTimeout(calm, 1300); } // 声音设备等书出现以后、手停下来再准备：放在加载里会卡住动画，放在翻页时会顿一下
  // 支持 studio.html 实时控制跳页、装扮开关、放置/删除贴纸、摇贴纸、导出当前页截图
  addEventListener('message', async (e) => {
    // 只听外面那一层页面（studio.html 或嵌入它的页面）的指令；别的窗口发来的不理，免得被别人遥控截图
    if (parent === window || e.source !== parent) return;
    const d = e.data; if (!d || typeof d !== 'object') return;
    if (d.type === 'jump' && typeof d.n === 'number') jumpTo(d.n);
    if (d.type === 'reply') reply?.open();
    if (d.type === 'decor') applyDecor(d);
    if (d.type === 'buddyPoke') { if (!decorState.mascot) applyDecor({ mascot: true }); buddyPoke(); }
    if (d.type === 'buddyWear') { if (!decorState.mascot) applyDecor({ mascot: true }); setBuddyWear(d.wear || ''); }
    if (d.type === 'placeSticker' && d.item) {
      const im = await loadImgSimple(d.item.src);
      if (im) { tray.addPlaced(d.item, im); renderer.shadowMap.needsUpdate = true; }
    }
    if (d.type === 'removeSticker' && d.id) { tray.removePlaced(d.id); renderer.shadowMap.needsUpdate = true; }
    if (d.type === 'scaleSticker' && d.id) { tray.scalePlaced(d.id, d.scale); renderer.shadowMap.needsUpdate = true; }
    if (d.type === 'shake') tray.shake(nTurned);
    if (d.type === 'shot') {
      scene.updateMatrixWorld(); draw(false);
      try { parent.postMessage({ type: 'shot', dataUrl: canvas.toDataURL('image/png'), spread: nTurned }, '*'); } catch (err) {}
      draw(true);
    }
  });
  if (parent !== window) try { parent.postMessage({ type: 'spread', n: nTurned }, '*'); } catch (e) {} // 从这里开始才收得到指令：再报一次页码，工坊在加载时选的页这时候翻过去
})();

// 打包前在浏览器里跑一次（?bake）：把所有画布导出成图片，交给 tools/pack.mjs
async function bake() {
  const texts = new Set(), add = (v) => (Array.isArray(v) ? v : [v]).forEach((t) => t && texts.add(t));
  Object.values(C.COPY.clawd).forEach(add); Object.values(C.COPY.clawdTask).forEach(add);
  for (const t of texts) for (const s of ['l', 'c', 'r']) C.sayArt(t, s);
  const out = {}, probe = C.cv(256, 256), pg = probe.getContext('2d', { willReadFrequently: true });
  for (const [k, c] of Object.entries(C.ART)) {
    pg.clearRect(0, 0, 256, 256); pg.drawImage(c, 0, 0, 256, 256);
    const d = pg.getImageData(0, 0, 256, 256).data; let opaque = true; for (let i = 3; i < d.length; i += 4) if (d[i] < 250) { opaque = false; break; }
    let img = c; if (/:b$|^stuckback/.test(k)) { img = C.cv(c.width / 2, c.height / 2); img.getContext('2d').drawImage(c, 0, 0, img.width, img.height); } // 背面很少看到，小一半
    const o = { s: opaque ? img.toDataURL('image/jpeg', 0.84) : img.toDataURL('image/webp', 0.86), w: c.width, h: c.height };
    if (!opaque && !/^say:|^loose:|^laser:|^desk:|^decal|:b$|^stuckback/.test(k)) {
      const m = alphaMask(c), b = new Uint8Array(512); m.forEach((v, i) => { if (v > 90) b[i >> 3] |= 1 << (i & 7); }); o.m = 'x,' + btoa(String.fromCharCode(...b));
      o.o = S.outlines(c, 160).map((L) => L.map((p) => p.map((v) => Math.round(v * 1e4) / 1e4)));
    }
    out[k] = o;
  }
  // 人物立绘的宽高：打包版没有原图，立体件按这个比例做
  out.__dims = {}; if (IMG.presenter) out.__dims.presenter = [IMG.presenter.width, IMG.presenter.height]; if (IMG.wisher?.stand) out.__dims.wisher = [IMG.wisher.stand.width, IMG.wisher.stand.height];
  if (Q.get('bake') === 'post') return void parent.postMessage({ type: 'baked', out }, location.origin); // 工坊里直接导出：交给外面那一页拼成文件，见 studio.html
  await fetch('/bake' + location.search, { method: 'POST', body: JSON.stringify(out) }); // 网址里的 book、theme 一起带上，存成对应的文件
  document.title = 'baked ' + Object.keys(out).length;
}
