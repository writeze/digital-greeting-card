// 风景：Blender 渲染的雪山和草地。渲染时的镜头和这里的镜头同一个位置、同一个角度，
// 所以把图按那个镜头投回地面和远景上，书放在上面正好对得上；转动视角时近处和远处会错开，有纵深。
// 手指划过：雪上留下沟，草被压弯再弹起来。书推着走，会压出痕迹。
import * as THREE from 'three';
import { cv } from './content.js';
// 每页对应的时刻。tint 整体偏什么颜色；veil 蒙一层雾：颜色和多少；shade 影子颜色和深浅；bow 彩虹
export const MOMENTS = [
  { pic: 'snow_dawn', shade: ['#4a5f9c', 0.50] }, // 封面：雪山日出，坡上两个人在等太阳
  { pic: 'snow_day', shade: ['#3f5c9c', 0.50] }, // 目录：放晴的上午
  { pic: 'snow_dusk', shade: ['#34407c', 0.46] }, // 停电那晚：天刚黑，小屋的灯亮着
  { pic: 'meadow_day', shade: ['#16260c', 0.62] }, // 笑点：晴天草地
  { pic: 'snow_day', shade: ['#4a5f92', 0.30], tint: [0.95, 0.97, 1.0], veil: ['#e6edf6', 0.30] }, // 合照：下着雪
  { pic: 'meadow_day', shade: ['#16260c', 0.58], bow: 1, tint: [0.99, 1.0, 1.02] }, // 年终回顾：雨刚停，天边有彩虹
  { pic: 'meadow_gold', shade: ['#1f2208', 0.62] }, // 许愿：草地上的黄昏
  { pic: 'meadow_day', shade: ['#1c2a12', 0.56], tint: [1.03, 0.99, 0.97], veil: ['#ffe9e2', 0.10] }, // 最后一页：春天的上午
  { pic: 'snow_dawn', shade: ['#4a5796', 0.50], tint: [1.02, 0.97, 0.95] }, // 封底：回家的时候
];
// 渲染用的镜头（和 Blender 脚本里的一样）：位置、俯角、横着看多宽
const LENS = { w: { pos: [0, 35.35, 56.5], p: 0.54, hx: 0.95 }, t: { pos: [0, 100.04, 96.22], p: 0.80, hx: 0.27 } };
const FLOOR = { meadow_day: '#556e40', meadow_gold: '#6f652c', snow_dawn: '#e7e0df', snow_day: '#e1e5e9', snow_dusk: '#aaaecb' }; // 每种风景近处地面的平均颜色，当网页的底色
const AREA = { x: 48, z0: -26, z1: 46, k: 8 }; // 留痕迹的那块地：左右各 48，前后 72，每厘米 8 个点
export function buildStage({ root, touch, renderer, dir = './assets/vista/' }) {
  const turns = matchMedia('(any-pointer: coarse)').matches; let tall = null, n = 0, ver = 0, mix = 1, first = null; const cache = new Map(), use = new Map(); let clock = 0;
  const url = (pic, front, t = tall) => `${dir}${pic}_${t ? 't' : 'w'}${front ? 'f' : ''}.webp`;
  const aimAt = (P, V, o) => { const L = LENS[o.tall ? 't' : 'w']; P.value.set(...L.pos); V.value.set(Math.sin(L.p), Math.cos(L.p), L.hx, o.a * L.hx); }; // 这张图是用哪个镜头渲染的
  // iPhone 的浏览器内核传一张解码好的大图要 80 毫秒，正好卡在翻页里。第一张量出来慢，后面的就在后台线程里直接解成像素（已经上下翻好），主线程只拷贝，还分成几帧传
  let job = null, jobs = 0; const wait = new Map();
  function pixels(u, a) { // a：带透明的图，颜色先乘上透明度，放大时边上才不会发黑
    job ??= (() => { const src = `onmessage = async (e) => { const { u, i } = e.data; try { const b = await createImageBitmap(await (await fetch(u)).blob(), { colorSpaceConversion: 'none' }), w = b.width, h = b.height, g = new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true }); g.setTransform(1, 0, 0, -1, 0, h); g.drawImage(b, 0, 0); b.close(); const d = g.getImageData(0, 0, w, h).data; if (e.data.a) for (let k = 0; k < d.length; k += 4) { const a = d[k + 3] / 255; if (a < 1) { d[k] *= a; d[k + 1] *= a; d[k + 2] *= a; } } postMessage({ i, w, h, d }, [d.buffer]); } catch (x) { postMessage({ i }); } };`, a = URL.createObjectURL(new Blob([src], { type: 'text/javascript' })), w = new Worker(a);
      w.onmessage = ({ data: m }) => { wait.get(m.i)?.(m.d ? { raw: new Uint8Array(m.d.buffer), width: m.w, height: m.h } : null); wait.delete(m.i); }; w.onerror = () => { api.slow = false; for (const r of wait.values()) r(null); wait.clear(); }; setTimeout(() => URL.revokeObjectURL(a), 10000); return w; })();
    return new Promise((r) => { const i = ++jobs; wait.set(i, r); setTimeout(() => { if (wait.delete(i)) r(null); }, 15000); job.postMessage({ u: new URL(u, document.baseURI).href, i, a }); });
  }
  // 在后台线程解码（和书页的图一样）。直接打开本地文件时取不到，就用普通图片
  async function picture(u) {
    if (api.slow && api.bitmap) try { const a = /f\.webp$/.test(u), r = await pixels(u, a); if (r) { r.pm = a; return r; } } catch { /* 换下面的办法 */ }
    if (api.bitmap) try { const r = await fetch(u); if (r.ok) return await createImageBitmap(await r.blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch { /* 换普通图片再试 */ }
    const im = new Image(); im.decoding = 'async'; await new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = u; }); try { await im.decode?.(); } catch { /* 画的时候再解码 */ } return im;
  }
  function load(u) {
    use.set(u, ++clock); if (cache.has(u)) return cache.get(u);
    const o = { u, t: null, tall: /_tf?\.webp$/.test(u) };
    // 送进显卡只要一两毫秒：图已经在后台线程解码好、翻好了。送完就把那份内存还回去
    o.warm = () => { const t = o.t; if (!t || o.hot || !renderer) return; if (o.raw) { while (!o.strip()); return; } o.hot = true; const t0 = performance.now(); renderer.initTexture(t); if (o.bmp && o.bmp.width * o.bmp.height > 1e6 && performance.now() - t0 > 14) api.slow = true; if (o.bmp) { t.image = { width: o.bmp.width, height: o.bmp.height, src: u }; o.bmp.close(); o.bmp = null; } };
    // 一次传八分之一，全部传完返回 true
    o.strip = () => {
      if (o.hot || !o.raw) { o.warm(); return true; }
      const t = o.t, { raw, width: w, height: h } = o.raw, gl = renderer.getContext(), n = Math.ceil(h / 8), y = o.row || 0; if (!y) renderer.initTexture(t);
      renderer.state.bindTexture(gl.TEXTURE_2D, renderer.properties.get(t).__webglTexture); const S = renderer.state.pixelStorei || ((k, v) => gl.pixelStorei(k, v)); S(gl.UNPACK_FLIP_Y_WEBGL, false); S(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); S(gl.UNPACK_ALIGNMENT, 4);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, w, Math.min(n, h - y), gl.RGBA, gl.UNSIGNED_BYTE, raw, y * w * 4); renderer.state.unbindTexture(); o.row = y + n; ver++;
      if (o.row < h) return false; t.image = { width: w, height: h, src: u }; o.raw = null; o.hot = true; return true;
    };
    o.drip = async () => { while (!o.strip()) await new Promise((r) => { requestAnimationFrame(() => r()); setTimeout(r, 60); }); };
    o.ready = picture(u).then((im) => { const t = im.raw ? new THREE.FramebufferTexture(im.width, im.height) : new THREE.Texture(im); if (im.raw) { t.flipY = false; o.raw = im; o.pm = im.pm; } t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; if (im.close) { t.flipY = false; o.bmp = im; } t.needsUpdate = true; o.t = t; o.a = im.height / im.width; ver++; trim(); return o; }, () => { if (cache.get(u) === o) cache.delete(u); return o; });
    cache.set(u, o); return o;
  }
  // 显存里最多留 6 张，最久没用的先放掉
  let keep = new Set(); const inUse = (t) => t === U.uA.value || t === U.uB.value || t === FU.uF.value;
  function trim() { const L = [...cache.keys()].filter((u) => cache.get(u).t && !keep.has(u) && !inUse(cache.get(u).t)).sort((a, b) => use.get(a) - use.get(b)); while (cache.size > 6 && L.length) { const u = L.shift(); cache.get(u).t.dispose(); cache.get(u).bmp?.close(); cache.delete(u); use.delete(u); } }
  const blank = (() => { const c = cv(2, 2), g = c.getContext('2d'); g.fillStyle = '#e9edf4'; g.fillRect(0, 0, 2, 2); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; return t; })();
  // —— 痕迹：一张灰度图，越亮压得越深
  const TW = AREA.x * 2 * AREA.k, TH = (AREA.z1 - AREA.z0) * AREA.k, tc = cv(TW, TH), tg = tc.getContext('2d', { willReadFrequently: false }), tt = new THREE.CanvasTexture(tc); tt.colorSpace = THREE.NoColorSpace; tt.generateMipmaps = false; tt.minFilter = THREE.LinearFilter; tt.flipY = false;
  const wipe = () => { tg.globalCompositeOperation = 'source-over'; tg.globalAlpha = 1; tg.fillStyle = '#000'; tg.fillRect(0, 0, TW, TH); tt.needsUpdate = true; ver++; marks = false; }; let marks = false, fade = 0, idle = 0; wipe();
  const tx = (x) => (x + AREA.x) * AREA.k, tz = (z) => (z - AREA.z0) * AREA.k;
  const U = { uA: { value: blank }, uB: { value: blank }, uMix: { value: 1 }, uFlat: { value: 0 }, uPa: { value: new THREE.Vector3() }, uLa: { value: new THREE.Vector4() }, uPb: { value: new THREE.Vector3() }, uLb: { value: new THREE.Vector4() }, uTa: { value: new THREE.Color(1, 1, 1) }, uTb: { value: new THREE.Color(1, 1, 1) }, uVa: { value: new THREE.Vector4(1, 1, 1, 0) }, uVb: { value: new THREE.Vector4(1, 1, 1, 0) }, uBow: { value: 0 }, uBc: { value: new THREE.Vector4(0.62, 0.20, 0.372, 0.765) }, uT: { value: tt }, uK: { value: new THREE.Vector2(0, 1) }, uTx: { value: new THREE.Vector2(1 / TW, 1 / TH) } };
  // 每张图带着自己的镜头（位置；俯角的正弦、余弦，横、竖看多宽）：横屏那张和竖屏那张可以同时在场，转屏时叠化，不会错位
  const PROJ = `vec2 lens(vec3 p, vec3 P, vec4 L) { vec3 d = p - P; float f = -d.y * L.x - d.z * L.y; return 0.5 + 0.5 * vec2(d.x / (L.z * f), (d.y * L.y - d.z * L.x) / (L.w * f)); } vec2 fold(vec2 u) { return abs(mod(u + 1.0, 2.0) - 1.0); }`;
  const VS = 'varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  const mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: `varying vec3 vP; ${PROJ}
    uniform sampler2D uA, uB, uT; uniform vec2 uK, uTx; uniform float uMix, uFlat, uBow; uniform vec3 uPa, uPb; uniform vec4 uLa, uLb; uniform vec4 uBc; uniform vec3 uTa, uTb; uniform vec4 uVa, uVb;
    // 雪被压下去，边上挤出一圈
    float deep(vec2 q) { float h = texture2D(uT, q).r; return -smoothstep(0.24, 0.95, h) + 0.20 * smoothstep(0.02, 0.26, h) * (1.0 - smoothstep(0.24, 0.6, h)); }
    float grit(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec4 v = fract(sin(vec4(dot(i, vec2(127.1, 311.7)), dot(i + vec2(1, 0), vec2(127.1, 311.7)), dot(i + vec2(0, 1), vec2(127.1, 311.7)), dot(i + 1.0, vec2(127.1, 311.7)))) * 43758.5453); return mix(mix(v.x, v.y, f.x), mix(v.z, v.w, f.x), f.y); }
    void main() {
      vec3 p = vP; float press = 0.0; vec2 g = vec2(0.0); vec2 q = vec2((p.x + ${AREA.x.toFixed(1)}) / ${(AREA.x * 2).toFixed(1)}, (p.z - ${AREA.z0.toFixed(1)}) / ${(AREA.z1 - AREA.z0).toFixed(1)});
      if (uK.y > 0.5 && q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0 && p.y > -0.2) { vec2 e = uTx * 2.0; q += (vec2(grit(p.xz * 1.3), grit(p.zx * 1.3 + 9.0)) - 0.5) * vec2(0.0048, 0.0064) * (1.0 - uK.x); press = texture2D(uT, q).r; g = vec2(deep(q + vec2(e.x, 0.0)) - deep(q - vec2(e.x, 0.0)), deep(q + vec2(0.0, e.y)) - deep(q - vec2(0.0, e.y))); }
      float grass = uK.x; vec3 pg = p; float bent = smoothstep(0.05, 0.9, press) * grass; pg.xz += vec2(0.9, -0.5) * bent * (0.7 + 0.5 * grit(p.xz * 1.6)); // 草顺着一个方向倒下去
      vec2 a = fold(lens(pg, uPa, uLa)), b = fold(lens(pg, uPb, uLb));
      vec3 ca = texture2D(uA, a).rgb * uTa, cb = texture2D(uB, b).rgb * uTb; ca = mix(ca, uVa.rgb, uVa.a); cb = mix(cb, uVb.rgb, uVb.a);
      float m = uMix >= 1.0 ? 1.0 : uFlat > 0.5 ? uMix : smoothstep(0.0, 1.0, uMix * 1.7 - 0.7 * (1.0 - b.x)); vec3 c = mix(ca, cb, m); // 新的风景从右往左铺过来，和翻页同一个方向
      if (uBow > 0.0) { vec2 r = (b - uBc.xy) * vec2(1.0, uLb.w / uLb.z); float t = (length(r) - uBc.z) / (uBc.z * 0.075); if (t > 0.0 && t < 1.0) { vec3 k = clamp(abs(mod((1.0 - t) * 4.7 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); c += k * 0.15 * uBow * m * smoothstep(0.0, 0.3, t) * smoothstep(1.0, 0.7, t) * smoothstep(uBc.w, uBc.w + 0.05, b.y); } }
      if (press > 0.004) { float s = dot(g, vec2(0.86, 0.34)); float d = smoothstep(0.30, 0.92, press);
        vec3 snow = c * (1.0 + clamp(-s * 1.15, -0.34, 0.09)); snow = mix(snow, snow * vec3(0.80, 0.87, 1.0), 0.62 * d);
        vec3 lawn = c * mix(vec3(1.0), vec3(0.66, 0.74, 0.62) + 0.22 * grit(p.xz * vec2(3.4, 1.5)), bent); c = mix(snow, lawn, grass); }
      gl_FragColor = vec4(c, 1.0);
    }` });
  const G = new THREE.BufferGeometry(), X = 210, R = [[0, 92], [0, -25], [130, -48]], V = [], I = []; R.forEach(([y, z], i) => { V.push(-X, y, z, X, y, z); if (i) { const k = i * 2; I.push(k - 2, k - 1, k + 1, k - 2, k + 1, k); } }); G.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); G.setIndex(I);
  const land = new THREE.Mesh(G, mat); land.position.y = -0.05; land.renderOrder = -9; land.frustumCulled = false; root.add(land);
  // 影子落在地上
  const sm = new THREE.ShadowMaterial({ color: '#4a5f9c', opacity: 0.5 }), sh = new THREE.Mesh(new THREE.PlaneGeometry(150, 110).rotateX(-Math.PI / 2), sm); sh.receiveShadow = true; sh.renderOrder = -8; sh.position.y = -0.03; root.add(sh); sm.polygonOffset = true; sm.polygonOffsetFactor = -1; sm.depthWrite = false;
  // 书前沿的那一排草，只盖住封底的边，不伸到纸页前面
  const FU = { uF: { value: blank }, uPf: { value: new THREE.Vector3() }, uLf: { value: new THREE.Vector4() }, uO: { value: 0 }, uPm: { value: 0 }, uTb: U.uTb }, fm = new THREE.ShaderMaterial({ uniforms: FU, transparent: true, depthWrite: false, vertexShader: VS, fragmentShader: `varying vec3 vP; ${PROJ} uniform sampler2D uF; uniform float uO, uPm; uniform vec3 uTb, uPf; uniform vec4 uLf; void main() { vec4 c = texture2D(uF, lens(vP, uPf, uLf)); if (uPm > 0.5) c.rgb /= max(c.a, 0.004); gl_FragColor = vec4(c.rgb * uTb, c.a * uO * smoothstep(0.0, 0.5, vP.y) * smoothstep(1.7, 0.8, vP.y)); }` });
  const fringe = new THREE.Mesh(new THREE.PlaneGeometry(56, 7).translate(0, 3.5, 0), fm); { const p = fringe.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 14.7); } fringe.renderOrder = 5; fringe.visible = false; fringe.frustumCulled = false; root.add(fringe);
  const shade = new THREE.Color(MOMENTS[0].shade[0]), goal = new THREE.Color(), one = [1, 1, 1], meadow = (M) => M.pic.startsWith('meadow');
  const setT = (c, v, M) => { c.setRGB(...(M.tint || one)); const f = M.veil || ['#ffffff', 0], k = new THREE.Color().setStyle(f[0], THREE.NoColorSpace); v.set(k.r, k.g, k.b, f[1]); };
  let shown = null, was = null, pend = null, green = 0, tries = 0;
  function show(o, M, now, turn) {
    if (now || !shown) { U.uA.value = U.uB.value = o.t; aimAt(U.uPa, U.uLa, o); setT(U.uTa.value, U.uVa.value, M); setT(U.uTb.value, U.uVb.value, M); mix = 1; }
    else { U.uA.value = U.uB.value; U.uPa.value.copy(U.uPb.value); U.uLa.value.copy(U.uLb.value); U.uTa.value.copy(U.uTb.value); U.uVa.value.copy(U.uVb.value); U.uB.value = o.t; setT(U.uTb.value, U.uVb.value, M); mix = 0; if (!turn && meadow(shown) !== meadow(M)) wipe(); }
    aimAt(U.uPb, U.uLb, o); if (o.tall) U.uBc.value.set(0.5, 0.60, 0.405, 0.765); else U.uBc.value.set(0.576, 0.20, 0.235, 0.765); U.uFlat.value = turn ? 1 : 0; was = now || !shown ? M : shown; shown = M; ver++; U.uMix.value = mix;
  }
  async function go(k, now, turn) {
    n = k; const M = MOMENTS[k] || MOMENTS[0], me = (pend = {}), other = turns ? [url(M.pic, false, !tall)] : [], near = [1, -1].map((d) => MOMENTS[k + d]).filter(Boolean).map((N) => url(N.pic)); keep = new Set([url(M.pic), url(M.pic, true), ...near, ...other]); const o = load(url(M.pic)), f = meadow(M) ? load(url(M.pic, true)) : null; if (!o.t) await o.ready; if (pend !== me) return o; if (!o.t) { if (tries < 4) setTimeout(() => { if (pend === me) go(k, now, turn); }, 1500 * ++tries); return o; } // 没下载成功：先留着原来的画面，过一会儿再试
    tries = 0; if (now) o.warm(); else { await o.drip(); if (pend !== me) return o; } if (shown !== M || now || U.uB.value !== o.t) show(o, M, now, turn);
    if (f) f.ready.then(() => { if (pend !== me || !f.t) return; return f.drip(); }).then(() => { if (pend === me && f.t && f.hot) { FU.uF.value = f.t; FU.uPm.value = f.pm ? 1 : 0; aimAt(FU.uPf, FU.uLf, f); fringe.userData.ok = true; ver++; } }); else fringe.userData.ok = false;
    // 前后两页的图先取好，翻过去不用等
    // near 是前后两页；other：会转屏的设备，这一页另一个方向的图也先备好
    setTimeout(async () => { for (const w of [near[0], ...other, near[1]]) { if (!w || pend !== me) continue; const a = load(w); await a.ready; while (pend === me && api.busy()) await new Promise((r) => setTimeout(r, 120)); // 纸在动的时候先等等
      if (pend === me) await new Promise((r) => (window.requestIdleCallback || ((q) => setTimeout(q, 60)))(() => { a.drip().then(r); }, { timeout: 900 })); } if (pend === me) trim(); }, now ? 1800 : 500); return o;
  }
  function arrange(t) { t = !!t; if (t === tall) return; const was = tall; tall = t; if (was !== null) go(n, false, true); } // 图没到之前，旧图还按它自己的镜头放着，不会变形
  // 画一笔：从 (x0,z0) 到 (x1,z1)，r 半径，k 压多深
  function stroke(x0, z0, x1, z1, r, k = 1) { const d = Math.hypot(x1 - x0, z1 - z0), m = Math.max(1, Math.ceil(d / (r * 0.35))); tg.globalCompositeOperation = 'lighten'; for (let i = d ? 1 : 0; i <= m; i++) { const x = tx(x0 + (x1 - x0) * i / m), z = tz(z0 + (z1 - z0) * i / m), R = r * 1.7 * AREA.k, v = tg.createRadialGradient(x, z, 0, x, z, R), s = Math.round(255 * k); v.addColorStop(0, `rgb(${s},${s},${s})`); v.addColorStop(0.42, `rgb(${s * 0.86 | 0},${s * 0.86 | 0},${s * 0.86 | 0})`); v.addColorStop(0.72, `rgb(${s * 0.24 | 0},${s * 0.24 | 0},${s * 0.24 | 0})`); v.addColorStop(1, 'rgb(0,0,0)'); tg.fillStyle = v; tg.fillRect(x - R, z - R, 2 * R, 2 * R); } tt.needsUpdate = true; marks = true; idle = 0; ver++; }
  // 书压出的印子：边是软的。用影子的模糊来画，苹果手机上也一样
  function print(x0, x1, z0, z1, k = 0.9) { const K = AREA.k, far = 4000; tg.save(); tg.globalCompositeOperation = 'lighten'; const c = Math.round(255 * k); for (const [o, blur, a] of [[0.35, 1.5, 0.42], [0, 0.7, 1]]) { const v = Math.round(c * a); tg.shadowColor = `rgb(${v},${v},${v})`; tg.shadowBlur = blur * K; tg.shadowOffsetX = far; tg.fillStyle = '#000'; tg.beginPath(); tg.roundRect(tx(x0 - o) - far, tz(z0 - o), (x1 - x0 + 2 * o) * K, (z1 - z0 + 2 * o) * K, 1.2 * K); tg.fill(); } tg.restore(); tt.needsUpdate = true; marks = true; idle = 0; ver++; }
  const api = {
    bitmap: false, slow: false, busy: () => false, // 能不能在后台解码；现在是不是正在翻页（都由 main.js 填）
    // under：屏幕中间（按钮条后面）现在看到的是不是草地；floor：近处地面的颜色
    arrange, stroke, print, wipe, shade, land, get meadow() { return green > 0.5; }, get under() { const M = U.uMix.value > 0.5 ? shown : was; return !!M && meadow(M); }, get floor() { const M = U.uMix.value > 0.5 ? shown : was; return (M && FLOOR[M.pic]) || FLOOR.snow_day; }, get opacity() { return sm.opacity; },
    ready: (k) => { first = go(k, true); return first; },
    snap(k) { if (k !== n || !shown) go(k, true); const M = MOMENTS[k] || MOMENTS[0]; shade.set(M.shade[0]); sm.color.copy(shade); sm.opacity = M.shade[1]; green = meadow(M) ? 1 : 0; U.uK.value.x = green; U.uBow.value = M.bow || 0; },
    sig(sp) { sp(ver); sp(mix); sp(U.uBow.value); sp(FU.uO.value); sp(U.uK.value.x); },
    update(dt, k, off = 0) {
      if (k !== n) go(k); const M = shown || MOMENTS[k] || MOMENTS[0], e = 1 - Math.exp(-dt * 3); if (mix < 1) { mix = Math.min(1, mix + dt / (U.uFlat.value ? 0.45 : 1.25)); U.uMix.value = mix * mix * (3 - 2 * mix); }
      goal.set(M.shade[0]); shade.lerp(goal, e); sm.color.copy(shade); if (Math.abs(sm.opacity - M.shade[1]) > 0.002) sm.opacity += (M.shade[1] - sm.opacity) * e;
      const near = (o, key, v) => { const d = v - o[key]; if (d) o[key] = Math.abs(d) < 0.004 ? v : o[key] + d * e; }; near(U.uBow, 'value', M.bow || 0); const gg = meadow(M) ? 1 : 0; if (green !== gg) { green = Math.abs(gg - green) < 0.004 ? gg : green + (gg - green) * e; U.uK.value.x = green; }
      near(FU.uO, 'value', gg && fringe.userData.ok && off < 0.6 ? 1 : 0); fringe.visible = FU.uO.value > 0.01;
      // 草慢慢弹起来；下雪的那页，痕迹会被新雪盖住
      if (marks) { idle += dt; const rate = green > 0.5 ? 0.055 : M.veil ? 0.012 : 0; if (rate && idle > 0.5) { fade += dt; if (fade > 1 / 15) { fade = 0; tg.globalCompositeOperation = 'source-over'; tg.fillStyle = `rgba(0,0,0,${rate})`; tg.fillRect(0, 0, TW, TH); tt.needsUpdate = true; ver++; if (idle > (green > 0.5 ? 5 : 22)) wipe(); } } }
      U.uK.value.y = marks ? 1 : 0;
    } };
  return api;
}
