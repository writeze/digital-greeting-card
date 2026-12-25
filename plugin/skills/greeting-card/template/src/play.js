// 会动的小东西：受重力的贴纸、液态玻璃水珠、笑声、音乐。
// 坐标都是书摊平后的世界坐标：x<0 左页，x>0 右页，z 往读者方向变大。单位厘米。
import * as THREE from 'three';
import * as C from './content.js';
import { applyFoil } from './foil.js';
import { laserArt, laserFor, goldMask } from './foil-art.js';

const PI = Math.PI, HALF = PI / 2, { W, D } = C.BOOK;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ------------------------------------------------------------------ 重力
// 电脑上：往屏幕下方掉，转书就跟着变方向。手机允许读取方向后：按手机真实的倾斜
export const tilt = { on: false, r: 0, d: 1, ask: typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function', base: null, swung: false };
function onOrient(e) {
  if (e.beta === null || e.gamma === null) return;
  const b = e.beta * PI / 180, g = e.gamma * PI / 180, gx = Math.cos(b) * Math.sin(g), gy = -Math.sin(b);
  const a = ((screen.orientation && screen.orientation.angle) || window.orientation || 0) * PI / 180;
  tilt.r = Math.cos(a) * gx - Math.sin(a) * gy; tilt.d = -(Math.sin(a) * gx + Math.cos(a) * gy); tilt.on = true;
  if (!tilt.base) tilt.base = [tilt.r, tilt.d];
  if (Math.hypot(tilt.r - tilt.base[0], tilt.d - tilt.base[1]) > 0.3) tilt.swung = true;
}
export async function askTilt() {
  if (tilt.on || tilt.asked) return tilt.on; tilt.asked = true;
  try { if (tilt.ask && await DeviceOrientationEvent.requestPermission() !== 'granted') return false; addEventListener('deviceorientation', onOrient); return true; } catch (e) { return false; }
}
if (!tilt.ask && typeof DeviceOrientationEvent !== 'undefined') addEventListener('deviceorientation', onOrient);
const G = { x: 0, z: 1 };
function gravity(yaw) { const r = tilt.on ? tilt.r : 0, d = tilt.on ? tilt.d : 1, c = Math.cos(yaw), s = Math.sin(yaw); G.x = r * c + d * s; G.z = -r * s + d * c; return G; }

// ------------------------------------------------------------------ 能揭下来的贴纸
export function buildTray(ctx) {
  const { root, leaves, leafPoint, texOf, spreadPhi, pieces, bud, tick, stickers = [], pageStickers: initPageStickers = true, pinOnDrag = false, onPin = null, recast = () => {}, paper = 0.03 } = ctx; // paper：半张卡纸的厚度，leafPoint 给的是纸的正中间
  const geo = new THREE.PlaneGeometry(1, 1), mats = new Map(), bodies = [], pool = [];
  let showDefault = initPageStickers;
  const maskOf = (c, sp) => { const t = texOf(c, false, sp); t.colorSpace = THREE.NoColorSpace; return t; };
  function laserMat(kind, sp, off = -3) {
    const a = laserArt(kind), m = new THREE.MeshLambertMaterial({ map: texOf(a.map, false, sp), transparent: true, alphaTest: 0.02, depthWrite: false, polygonOffset: true, polygonOffsetFactor: off, polygonOffsetUnits: off });
    return applyFoil(m, maskOf(a.mask, sp), { cells: [30, 30], facet: 0.2 });
  }
  const mat = (o, sp) => {
    const pic = o.slot != null && stickers.length, laser = !pic && C.LASER_ON ? laserFor(o) : null;
    const k = pic ? 'img:' + (o.slot % stickers.length) : laser ? 'laser:' + laser : o.kind + (o.color || ''); if (mats.has(k)) return mats.get(k);
    if (laser) { const m = laserMat(laser, sp); mats.set(k, m); return m; }
    const face = C.looseArt(o, stickers);
    const m = new THREE.MeshLambertMaterial({ map: texOf(face, false, sp), transparent: true, alphaTest: 0.02, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); mats.set(k, m);
    if (pic) { const g = goldMask(face, 'loose:img:' + (o.slot % stickers.length) + ':m'); if (g) applyFoil(m, maskOf(g, sp), { tint: '#f7c75e', cells: [40, 40], facet: 0.16, ink: 0.75 }); }
    return m;
  };
  function make(o, customMat = null) {
    const b = { ...o, x: 0, z: 0, y: 0, vx: 0, vz: 0, vy: 0, a: 0, va: 0, k: 1, held: null, live: false, wait: 0 };
    b.m = new THREE.Mesh(geo, customMat || mat(o, Math.max(0, o.spread))); b.m.receiveShadow = true; b.m.renderOrder = 2; b.m.visible = false; b.m.matrixAutoUpdate = false; b.m.userData.loose = b; b.m.frustumCulled = false; root.add(b.m); bodies.push(b); return b;
  }
  for (const o of C.LOOSE) {
    const f = o.face, spread = f & 1 ? (f + 1) / 2 : f / 2, cover = f === 1 || f === 2 * C.NLEAF - 2, pw = cover ? C.COVER_PX : C.PAGE_PX, w = cover ? W + C.BOOK.over : W, d = cover ? D + C.BOOK.over * 2 : D;
    const hx = o.x / pw[0] * w - (f & 1 ? w : 0), hz = o.y / pw[1] * d - d / 2, r = o.s * 0.66 / 1024 * w;
    make({ ...o, spread, home: [hx, hz, -(o.rot || 0)], r: r * 0.9, size: r * 2.3, builtIn: true });
  }
  function addPlaced(item, img) {
    if (!img || !item) return null;
    const prev = bodies.find((b) => b.placed && b.id === item.id);
    if (prev) removePlaced(item.id);
    const r = (item.scale || 1) * 1.72;
    const sp = Math.max(0, item.spread), face = img.laser ? null : C.makeStickerCanvas(img);
    const m = img.laser ? laserMat(img.laser, sp, -4) : new THREE.MeshLambertMaterial({ map: texOf(face, false, sp), transparent: true, alphaTest: 0.02, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    if (face) { let g = null; try { g = goldMask(face); } catch (e) { /* 跨域的图读不了像素，就不烫金 */ } if (g) applyFoil(m, maskOf(g, sp), { tint: '#f7c75e', cells: [40, 40], facet: 0.16, ink: 0.75 }); }
    const x = clamp(item.x ?? 14.2, -W + r + 0.5, W - r - 0.5);
    const z = clamp(item.z ?? 3.2, -D / 2 + r + 0.5, D / 2 - r - 0.5);
    const rot = item.rot || 0;
    const b = make({ id: item.id, src: item.src, kind: 'placed', spread: item.spread, home: [x, z, rot], r: r * 0.9, size: r * 2.35, placed: true }, m);
    reset(b); b.k = 1;
    return b;
  }
  function removePlaced(id) {
    const idx = bodies.findIndex((b) => b.placed && b.id === id);
    if (idx < 0) return; if (cu.b === bodies[idx]) curlOff();
    const [b] = bodies.splice(idx, 1);
    root.remove(b.m); b.m.material?.userData?.foil?.uFoilMask.value.dispose(); b.m.material?.map?.dispose?.(); b.m.material?.dispose?.();
  }
  function scalePlaced(id, scale) {
    const b = bodies.find((x) => x.placed && x.id === id);
    if (!b) return;
    const r = (scale || 1) * 1.72;
    b.r = r * 0.9; b.size = r * 2.35;
  }
  function setPageStickers(on) { showDefault = !!on; }
  // 笑出来的「哈」：一共 28 个，用完了从最早的开始换
  const HA = ['#ffdf5a', '#d8402e', '#ffffff', '#f2b8c6'];
  for (let i = 0; i < 28; i++) { const r = 1.05 + (i % 3) * 0.16, b = make({ kind: 'ha', color: HA[i % 4], spread: -1, home: [0, 0, 0], r, size: r * 2.55, pooled: true }); pool.push(b); }
  let pn = 0;
  function reset(b) { if (b.pooled) { b.spread = -1; b.live = false; return; } [b.x, b.z, b.a] = b.home; b.y = b.vx = b.vz = b.vy = b.va = 0; b.glued = !b.fall; b.live = !b.fall; b.wait = 0; b.k = 1; b.held = null; }
  bodies.forEach(reset);
  function spawn(spread, x, y, z, vx, vy, vz) {
    const b = pool[pn++ % pool.length]; Object.assign(b, { spread, x, y, z, vx, vy, vz, a: Math.random() * 6, va: (Math.random() - 0.5) * 16, glued: false, live: true, k: 0.3, held: null }); return b;
  }
  const unglue = (b) => { if (!b.glued) return; b.glued = false; b.vy = 9 + Math.random() * 5; b.va = (Math.random() - 0.5) * 8; tick(0.16); };
  function shake(spread) { bodies.forEach((b, i) => { if (b.spread !== spread || !b.live) return; setTimeout(() => { unglue(b); b.vy = Math.max(b.vy, 8 + Math.random() * 8); b.vx += (Math.random() - 0.5) * 20; }, i * 14); }); }

  const p0 = new THREE.Vector3(), n0 = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), bx = new THREE.Vector3(), by = new THREE.Vector3(), M = new THREE.Matrix4();
  function place(b, i) {
    const right = b.x >= 0, L = leaves[right ? b.spread : b.spread - 1], s = Math.abs(b.x);
    leafPoint(L, s, b.z / (L.depth / 2), p0, n0); if (!right) n0.negate();
    p0.addScaledVector(n0, (L.cover ? L.t / 2 : paper) + 0.035 + (i % 12) * 0.0025 + b.y);
    X.crossVectors(n0, Z).normalize(); Y.crossVectors(n0, X).normalize();
    const c = Math.cos(b.a), sn = Math.sin(b.a), sz = b.size * b.k * (1 + Math.min(b.y, 10) * 0.012);
    bx.copy(X).multiplyScalar(c).addScaledVector(Y, sn).multiplyScalar(sz); by.copy(X).multiplyScalar(-sn).addScaledVector(Y, c).multiplyScalar(sz);
    M.makeBasis(bx, by, n0).setPosition(p0); b.m.matrix.copy(M); b.m.matrixWorldNeedsUpdate = true;
    return L;
  }
  // ---- 揭贴纸：从手指按着的那一角卷起来，卷边扫过整张，才离开纸面；放下时卷边倒着走回去，把它压平。
  // 同一时间只有一张在揭：它临时换上一块细分的面，每帧算顶点。背面是白色的底纸
  const PEEL = 0.34, PRESS = 0.26, SEG = 18, cg = new THREE.PlaneGeometry(1, 1, SEG, SEG), flat0 = cg.attributes.position.array.slice();
  const backMat = new THREE.MeshLambertMaterial({ color: '#fbf7ef', emissive: '#6b655c', side: THREE.BackSide, transparent: true, alphaTest: 0.3, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  backMat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = diffuse;'); };
  const back = new THREE.Mesh(cg, backMat); back.visible = false; back.matrixAutoUpdate = false; back.frustumCulled = false; back.renderOrder = 2; root.add(back);
  const depMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaTest: 0.5 });
  const cu = { b: null, dx: 0.7, dy: 0.7, f: 0, t: 0, mode: '', bend: 0 };
  function curlOn(b, x, z) {
    if (cu.b && cu.b !== b) curlOff(); const c = Math.cos(b.a), n = Math.sin(b.a), wx = x - b.x, wz = z - b.z; // 按着的点，换到贴纸自己的方向
    let lx = wx * c + wz * n, ly = -(-wx * n + wz * c); const l = Math.hypot(lx, ly); if (l < b.size * 0.08) { lx = 0.75; ly = -0.66; } else { lx /= l; ly /= l; }
    Object.assign(cu, { b, dx: -lx, dy: -ly, t: 0, mode: 'peel', bend: 0 }); b.m.geometry = cg; b.m.castShadow = true; b.m.material.depthWrite = true;
    for (const m of [backMat, depMat]) { const had = !!m.map; m.map = b.m.material.map; if (!had) m.needsUpdate = true; } b.m.customDepthMaterial = depMat; back.visible = true; recast();
  }
  function curlOff() { const b = cu.b; if (!b) return; b.m.geometry = geo; b.m.castShadow = false; b.m.material.depthWrite = false; back.visible = false; cu.b = null; recast(); cu.mode = ''; }
  function curl(dt) {
    const b = cu.b; if (!b) return; if (!b.m.visible) return curlOff(); cu.t += dt; let front, R = 0.26, top = 1.05;
    if (cu.mode === 'peel') { const k = Math.min(1, cu.t / PEEL); front = -0.62 + 1.3 * k * k * (3 - 2 * k); if (k >= 1) { cu.mode = 'hold'; cu.t = 0; } } else front = 0.68;
    if (cu.mode === 'hold') { const k = Math.min(1, cu.t / 0.2), v = Math.min(1, Math.hypot(b.vx, b.vz) / 60); top = 1.05 + (0.3 + 0.35 * v - 1.05) * (1 - (1 - k) ** 3); R = 0.26 + 1.1 * k; cu.bend = top; if (!b.held && b.glued) { cu.mode = 'press'; cu.t = 0; } else if (!b.held) return curlOff(); }
    if (cu.mode === 'press') { const k = Math.min(1, cu.t / PRESS), e = 1 - (1 - k) ** 2; front = 0.68 - 1.36 * e; top = cu.bend; R = 0.5; b.y = 0.55 * (1 - k) ** 3; if (k >= 1) { b.y = 0; place(b, bodies.indexOf(b)); return curlOff(); } }
    const p = cg.attributes.position, sz = b.size;
    for (let i = 0; i < p.count; i++) {
      const x = flat0[i * 3], y = flat0[i * 3 + 1], q = x * cu.dx + y * cu.dy, u = front - q; let z = 0, m = 0;
      if (u > 0) { const an = Math.min(u / R, top), over = Math.max(0, u - R * top); m = u - (R * Math.sin(an) + over * Math.cos(top)); z = R * (1 - Math.cos(an)) + over * Math.sin(top); }
      p.setXYZ(i, x + cu.dx * m, y + cu.dy * m, z * sz);
    }
    p.needsUpdate = true; cg.computeVertexNormals(); back.matrix.copy(b.m.matrix); back.matrixWorldNeedsUpdate = true;
  }
  // 刚从桌上拿来的一枚：已经在纸面上方了，从一角开始压平
  function land(b) { place(b, bodies.indexOf(b)); curlOn(b, b.x + b.size * 0.3, b.z + b.size * 0.26); Object.assign(cu, { mode: 'press', t: 0, bend: 0.62 }); }
  let tickT = 0, lastYaw = 0, openT = 0, openS = -1;
  const hitSound = (v, t) => { if (v > 7 && t - tickT > 0.07) { tickT = t; tick(clamp(v / 160, 0.05, 0.2)); } };
  // 一步：积分、碰撞。在书页平面上当圆片算
  function step(list, dt, t, obst) {
    for (const b of list) {
      if (b.k < 1) b.k = Math.min(1, b.k + dt * 5);
      if (b.held && cu.b === b && cu.mode === 'peel') { b.vx = b.vz = 0; b.y = lerp(b.y, 0.12, 1 - Math.exp(-dt * 10)); continue; } // 还没揭下来，先不跟手走
      if (b.held) { const ox = b.x, oz = b.z, k = 1 - Math.exp(-dt * 26); b.x = lerp(b.x, b.held[0], k); b.z = lerp(b.z, b.held[1], k); b.vx = lerp(b.vx, (b.x - ox) / dt, 0.35); b.vz = lerp(b.vz, (b.z - oz) / dt, 0.35); b.y = lerp(b.y, 1.1, 1 - Math.exp(-dt * 14)); b.vy = 0; b.va *= 0.9; b.a += b.va * dt; continue; }
      if (b.glued) continue;
      if (b.y > 0 || b.vy > 0) { b.vy -= 62 * dt; b.y += b.vy * dt; if (b.y <= 0) { b.y = 0; hitSound(-b.vy, t); b.vy = b.vy < -10 ? -b.vy * 0.3 : 0; b.vx *= 0.8; b.vz *= 0.8; b.va *= 0.7; } }
      const air = b.y > 0.4, gk = air ? 8 : 40; b.vx += G.x * gk * dt; b.vz += G.z * gk * dt;
      const dr = Math.exp(-dt * (air ? 0.3 : 1.3)); b.vx *= dr; b.vz *= dr; b.va *= Math.exp(-dt * (air ? 0.2 : 2.2));
      b.x += b.vx * dt; b.z += b.vz * dt; b.a += b.va * dt;
    }
    for (let it = 0; it < 3; it++) for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j]; if (a.y > 1.6 || b.y > 1.6) continue;
      let nx = b.x - a.x, nz = b.z - a.z; const R = a.r + b.r, d2 = nx * nx + nz * nz; if (d2 >= R * R || d2 < 1e-6) continue;
      const d = Math.sqrt(d2); nx /= d; nz /= d; const wa = a.glued || a.held ? 0 : 1 / (a.r * a.r), wb = b.glued || b.held ? 0 : 1 / (b.r * b.r), ws = wa + wb; if (!ws) continue;
      const pen = (R - d - 0.01) * 0.7; if (pen > 0) { a.x -= nx * pen * wa / ws; a.z -= nz * pen * wa / ws; b.x += nx * pen * wb / ws; b.z += nz * pen * wb / ws; }
      const vn = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz;
      if (vn < 0) {
        const jn = -vn * (vn < -4 ? 1.3 : 1) / ws; a.vx -= nx * jn * wa; a.vz -= nz * jn * wa; b.vx += nx * jn * wb; b.vz += nz * jn * wb; if (!it) hitSound(-vn, t);
        const tx = -nz, tz = nx, vt = (b.vx - a.vx) * tx + (b.vz - a.vz) * tz + b.va * b.r + a.va * a.r, jt = clamp(-vt * 0.33 / ws, -0.5 * jn, 0.5 * jn);
        a.vx -= tx * jt * wa; a.vz -= tz * jt * wa; b.vx += tx * jt * wb; b.vz += tz * jt * wb; a.va += 2 * jt * wa / a.r; b.va += 2 * jt * wb / b.r;
      }
    }
    for (const b of list) {
      if (b.glued) continue;
      const wall = (nx, nz, pen) => { b.x -= nx * pen; b.z -= nz * pen; const vn = b.vx * nx + b.vz * nz; if (vn > 0) { hitSound(vn, t); const e = vn > 5 ? 1.32 : 1; b.vx -= nx * vn * e; b.vz -= nz * vn * e; const tx = -nz, tz = nx, sl = b.vx * tx + b.vz * tz - b.va * b.r; b.vx -= tx * sl * 0.3; b.vz -= tz * sl * 0.3; b.va += sl * 0.6 / b.r; } };
      const hx = W - 0.35 - b.r, hz = D / 2 - 0.35 - b.r;
      if (b.x > hx) wall(1, 0, b.x - hx); if (b.x < -hx) wall(-1, 0, -hx - b.x); if (b.z > hz) wall(0, 1, b.z - hz); if (b.z < -hz) wall(0, -1, -hz - b.z);
      // 立着的卡片：从前面碰上去会被挡住，从后面可以滑出来
      if (b.y < 1.5) for (const o of obst) {
        if (o.box) { // 字的那一块：贴纸绕着走，不压住字
          const [x0, z0, x1, z1] = o.box, qx = clamp(b.x, x0, x1), qz = clamp(b.z, z0, z1); let nx = b.x - qx, nz = b.z - qz; const d = Math.hypot(nx, nz); if (d >= b.r) continue;
          let pen; if (d > 1e-3) { nx /= d; nz /= d; pen = b.r - d; } else { const e = [b.x - x0, x1 - b.x, b.z - z0, z1 - b.z], k = e.indexOf(Math.min(...e)); nx = [-1, 1, 0, 0][k]; nz = [0, 0, -1, 1][k]; pen = e[k] + b.r; }
          const mv = Math.min(pen, dt * 34); b.x += nx * mv; b.z += nz * mv; const vn = b.vx * nx + b.vz * nz; if (vn < 0) { hitSound(-vn, t); b.vx -= 1.25 * vn * nx; b.vz -= 1.25 * vn * nz; } continue;
        }
        if (o.c) { let nx = b.x - o.x, nz = b.z - o.z; const R = b.r + o.c, d = Math.hypot(nx, nz); if (d < R && d > 0.01) { nx /= d; nz /= d; b.x += nx * (R - d); b.z += nz * (R - d); const vn = b.vx * nx + b.vz * nz; if (vn < 0) { b.vx -= 1.3 * vn * nx; b.vz -= 1.3 * vn * nz; } } continue; }
        const dz = b.z - o.z; if (Math.abs(b.x - o.x) < o.w && dz > -0.4 && dz < b.r * 0.7 && b.vz < 1) { b.z = o.z + b.r * 0.7; if (b.vz < 0) b.vz *= -0.25; }
      }
    }
  }
  function update(dt, n, t, yaw) {
    gravity(yaw);
    const phi = n > 0 && n < C.NLEAF ? spreadPhi(n) : 0, open = phi > 0.97 * PI;
    if (open && openS !== n) { openS = n; openT = t; tilt.swung = false; tilt.base = null; } if (!open && openS === n && phi < 0.9 * PI) openS = -1; if (openS !== n) openS = open ? n : -1;
    const active = [];
    for (const b of bodies) {
      if (b.spread < 0 || (b.builtIn && !showDefault)) { b.m.visible = false; continue; }
      const ph = spreadPhi(b.spread); if (ph < 0.06 * PI) { reset(b); b.m.visible = false; continue; }
      if (b.fall && !b.live && open && n === b.spread && t - openT > b.fall + 0.4) { b.live = true; b.y = 15 + Math.random() * 3; b.vy = -6; b.k = 1; b.va = (Math.random() - 0.5) * 12; }
      if (b.live && open && n === b.spread) active.push(b);
    }
    if (open && active.length) {
      // 手机歪一下，或者书转得快，贴纸就全掉下来
      const spin = Math.abs(yaw - lastYaw) / Math.max(dt, 1e-3); if (tilt.swung || spin > 3.2) for (const b of active) unglue(b);
      if (active.some((b) => !b.glued || b.held)) {
        const obst = []; for (const p of pieces) if (p.spread === n && p.u > 0.5 && p.struts.length) obst.push({ x: p.back ? p.spec.x - W : p.spec.x, z: p.spec.z - D / 2, w: Math.max(0.5, p.spec.wcm * 0.36) });
        for (const box of C.TEXT_BOX[n] || []) obst.push({ box });
        if (bud.g && bud.g.visible && bud.state === 'ground' && bud.p.y > 0.05) obst.push({ c: 1.7, x: bud.p.x, z: bud.p.z });
        step(active, dt / 2, t, obst); step(active, dt / 2, t, obst);
      }
    }
    lastYaw = yaw;
    bodies.forEach((b, i) => { if (b.spread < 0 || (b.builtIn && !showDefault)) { b.m.visible = false; return; } if (!b.live) { b.m.visible = false; return; } const L = place(b, i); b.m.visible = L.visible && spreadPhi(b.spread) > 0.06 * PI; });
    curl(dt);
  }
  return {
    bodies, update, spawn, shake, unglue, land, addPlaced, removePlaced, scalePlaced, setPageStickers,
    meshes: (n) => bodies.filter((b) => b.m.visible && b.spread === n).map((b) => b.m),
    has: (n) => bodies.some((b) => b.spread === n && b.live && (!b.builtIn || showDefault)),
    hit: (b, uv) => Math.hypot(uv.x - 0.5, uv.y - 0.5) < 0.46,
    grab(b, x, z) { if (b.glued) curlOn(b, x, z); b.glued = false; b.held = [x, z]; b.va += (Math.random() - 0.5) * 1.2; tick(0.18); },
    drag(b, x, z) { b.held = [clamp(x, -W + b.r, W - b.r), clamp(z, -D / 2 + b.r, D / 2 - b.r)]; },
    release(b) {
      b.held = null;
      if (b.placed || pinOnDrag) {
        b.glued = true; b.y = 0; b.vx = b.vz = b.vy = b.va = 0; b.home = [b.x, b.z, b.a];
        tick(0.12);
        onPin?.(b);
        return;
      }
      const v = Math.hypot(b.vx, b.vz);
      if (v < 14) { b.glued = true; b.y = 0; b.vx = b.vz = b.vy = b.va = 0; b.home = [b.x, b.z, b.a]; tick(0.12); return; } // 卷边压平见 curl()； 轻轻放下就粘在这里；甩出去才会飞
      if (v > 70) { b.vx *= 70 / v; b.vz *= 70 / v; } b.vy = 2;
    },
    poke(b) { if (b.glued) return unglue(b); b.vy = 15; b.vx += (Math.random() - 0.5) * 14; b.vz -= 12; b.va += (Math.random() - 0.5) * 14; tick(0.16); },
  };
}

// ------------------------------------------------------------------ 液态玻璃水珠
// 一整页的透明面，按几个圆算出连在一起的水珠形状。做法参考系统界面里的液态玻璃：
// · 截面是「凸起的超椭圆」：边上几乎竖直、往里很快变平，所以中间清清楚楚，折射集中在边上一圈；
// · 按水的折射率把视线弯一下，六个波长各弯各的（红光弯得少、蓝光弯得多），边上出现彩色的色散边；
// · 边缘一圈细亮线，朝光那边最亮、对面也有一点；手机允许读方向后，亮线跟着手机倾斜移动；
// · 边缘还映出旁边的画面（倒影），越斜映得越多；边缘内侧有明暗，看得出玻璃的厚度；
// · 高光跟着鼠标走，手机上跟着倾斜走；按住时水珠鼓起一点、从里面亮起来；外面投一圈淡影，影子中间被聚起来的光照亮（焦散）。
// 省电：只有偏移明显的边缘那一圈才分六个波长去取画面，中间平的地方只取一次
// 透出来的画面优先用「这一帧已经画好的屏幕」（screen.tex，主循环先画别的、再复制一块给这里），颜色和光照跟周围一模一样；
// 浏览器不支持复制屏幕时退回用页面贴图
export const LIQ_LAYER = 1; // 水珠单独放在第 1 层，主循环先画第 0 层，复制屏幕，再画这一层
const NB = 7, NC = NB * 2, FLOOR = D * 1176 / 1401; // 水珠流到台子边上就停，不盖住台子上的字
const LIGHT0 = new THREE.Vector3(-0.42, 0.5, 0.76).normalize(); // 光从左前上方来（跟场景里的太阳一致）
export function buildLiquid(ctx) {
  // 水珠用整个跨页的坐标：x 从左页外边 0 到右页外边 2W，所以能从左页流到右页。两页各铺一层，各自贴着自己那页
  const { root, leaves, spreadPhi, pageTex, pageTexR, leafPoint, screen, ptr, paper = 0 } = ctx, spread = C.SP.launch;
  const U = { uC: { value: Array.from({ length: NC }, () => new THREE.Vector4()) }, uA: { value: 0 }, uBox: { value: new THREE.Vector4(0, 0, 0, 0) }, uL: { value: LIGHT0.clone() } };
  const makeMat = (map, off) => new THREE.ShaderMaterial({
    uniforms: { map: { value: map }, uC: U.uC, uA: U.uA, uBox: U.uBox, uL: U.uL, uOff: { value: off }, uScreen: screen.tex, uRes: screen.res, uScr: screen.on }, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
    vertexShader: 'uniform float uOff; varying vec2 vP; void main(){ vP = vec2(uv.x * ' + W.toFixed(1) + ' + uOff, (1. - uv.y) * ' + D.toFixed(1) + '); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `
uniform sampler2D map, uScreen; uniform vec4 uC[${NC}]; uniform float uA, uOff, uScr; uniform vec2 uRes; uniform vec4 uBox; uniform vec3 uL; varying vec2 vP;
const float K = 2.6; const vec2 PG = vec2(${W.toFixed(1)}, ${D.toFixed(1)});
// 页面坐标：x 向右、y 向读者、z 朝上。VW 是看过来的方向
const vec3 VW = vec3(0., .7, .72);
// 六个波长的颜色，加起来正好是白色。第 0 个偏红，弯得最少；第 5 个偏蓝，弯得最多
const vec3 SW[6] = vec3[6](vec3(.5, 0., 0.), vec3(.35, .15, 0.), vec3(.15, .35, 0.), vec3(0., .35, .15), vec3(0., .15, .35), vec3(0., 0., .5));
const float DISP = .28; // 色散强弱：红光和蓝光各差 28% 的偏移
float field(vec2 p, out vec2 g, out float R, out float Gw){
  float s = 0.; g = vec2(0.); R = 0.; Gw = 0.;
  for (int i = 0; i < ${NC}; i++) { float r = uC[i].z; if (r < .03) continue; vec2 q = p - uC[i].xy; float l = max(length(q), 1e-4), w = exp(-K * min(l - r, 20.)); s += w; g += q / l * w; R += r * w; Gw += uC[i].w * w; }
  if (s < 1e-9) { R = 1.; return 9.; } g /= s; R /= s; Gw /= s; return -log(s) / K;
}
float field(vec2 p){ float s = 0.; for (int i = 0; i < ${NC}; i++) { float r = uC[i].z; if (r < .03) continue; s += exp(-K * min(length(p - uC[i].xy) - r, 20.)); } return s < 1e-9 ? 9. : -log(s) / K; }
vec3 page(vec2 p){ return texture2D(map, vec2(clamp((p.x - uOff) / PG.x, .004, .996), 1. - clamp(p.y / PG.y, .004, .996))).rgb; }
vec3 grab(vec2 fc){ return texture2D(uScreen, clamp(fc / uRes, .5 / uRes, 1. - .5 / uRes)).rgb; }
void main(){
  // 页面上 1 个像素是多少厘米：用相邻像素的差算出来，弯着的纸、斜着看都对（要在丢弃像素之前算）
  mat2 J = mat2(dFdx(vP), dFdy(vP)); float det = determinant(J), px = sqrt(abs(det)) + 1e-5; mat2 Ji = abs(det) > 1e-12 ? inverse(J) : mat2(0.);
  if (vP.x < uBox.x || vP.y < uBox.y || vP.x > uBox.z || vP.y > uBox.w) discard; // 离所有水珠都远的地方不用算
  vec2 g; float R, Gw, d = field(vP, g, R, Gw), ds = field(vP - vec2(.42, -.5));
  float aa = smoothstep(px, -px, d), m = smoothstep(.35, -.75, ds), core = smoothstep(-.2, -1., ds);
  if (aa <= 0. && m <= .002) discard;
  // 截面：边缘陡峭的厚玻璃倒角 + 整体微微凸起的圆顶，既有清晰折射边又有饱满体积感
  float s = max(-d, 0.), Rc = clamp(R * .85, .42, 1.8), x = clamp(s / Rc, 0., 1.), y1 = max(1. - pow(1. - x, 2.6), 1e-5), hgt = pow(y1, 1. / 2.6);
  float dome = clamp(1. - s / max(R, .35), 0., 1.);
  float h = Rc * .68 * hgt, slope = min(.58 * pow(1. - x, 1.6) * pow(y1, -1.6 / 2.6) + .36 * dome, 7.5);
  vec3 n = normalize(vec3(g * slope, 1.));
  // 视线从上往下穿过水面，按折射率 1.33 弯进去，再走过水的厚度落到纸上：边上的纸被拉进来，中间像凸透镜微微放大
  vec3 rd = refract(vec3(0., 0., -1.), n, 1. / 1.33);
  vec2 off = rd.xy / max(-rd.z, .22) * h * 3.0 - g * max(R - s, 0.) * .15;
  float edge = 1. - smoothstep(0., .58, x);
  vec2 mir = g * s * 2.4 + g * .18; // 倒影：边内 s 处映出边外差不多远的画面，像一圈弯的镜子
  vec3 bg, c = vec3(0.), rf;
  if (uScr > .5) {
    vec2 fc = gl_FragCoord.xy, o = Ji * off; bg = grab(fc); rf = grab(fc + Ji * mir);
    if (dot(o, o) * DISP * DISP < .09) c = grab(fc + o); // 色散不到 0.3 像素：取一次就够
    else for (int i = 0; i < 6; i++) c += grab(fc + o * (1. + DISP * (float(i) / 2.5 - 1.))) * SW[i];
  } else {
    bg = page(vP); rf = page(vP + mir);
    for (int i = 0; i < 6; i += 2) c += page(vP + off * (1. + DISP * (float(i) / 2.5 - 1.))) * (SW[i] + SW[i + 1]);
  }
  vec3 L = length(uL) > 1e-4 ? normalize(uL) : vec3(-.42, .5, .76);
  vec2 Ld = length(L.xy) > 1e-4 ? normalize(L.xy) : vec2(-.64, .77); float lit = dot(g, Ld);
  // 玻璃通透度与体积明暗：略微提饱和、在白纸上也能看出凸起的玻璃厚度
  float luma = dot(c, vec3(.2126, .7152, .0722)); c = max(mix(vec3(luma), c, 1.14), 0.);
  c *= .985 + .035 * lit * dome;
  c *= 1. - edge * edge * (.22 + .22 * max(-lit, 0.)); // 厚度：边缘内侧暗一圈，背光那边更暗
  float F = .06 + .94 * pow(1. - n.z, 3.6); c = mix(c, mix(vec3(.92, .96, 1.), rf * 1.06, .58), F * .68); // 斜着的地方映出旁边的画面和天光
  vec3 Hh = normalize(L + normalize(VW)); float nh = max(dot(n, Hh), 0.);
  c += pow(nh, 160.) * 1.25 + pow(nh, 28.) * .26 + pow(nh, 8.) * .06 * (1. - edge * .5); // 高光：一个小亮点 + 圆顶柔和反光
  // 边缘细亮线：大约 1.5 像素宽，朝光那边最亮，对面弱一些
  float band = smoothstep(0., px * 1.1, s) * (1. - smoothstep(px * 1.1, px * 3.0, s));
  c += band * (.16 + .95 * pow(max(lit, 0.), 2.5) + .48 * pow(max(-lit, 0.), 3.2));
  c += .28 * pow(edge, 1.3) * max(-lit, 0.) * smoothstep(0., .12, s); // 背光那边的内缘被透进来的光照亮（焦散弧）
  c = mix(c, c * 1.03 + vec3(.035, .033, .03) * (.4 + .6 * hgt), Gw) + band * Gw * .6; // 按住时从里面亮起来（亮一点就好，白纸上不能变成一片白）
  // 水珠外面：清晰的落影，影子中间亮（水珠把光聚到这里）
  vec3 outside = bg * (1. - .32 * m) + bg * .40 * core;
  if (uScr > .5) gl_FragColor = vec4(mix(outside, c, aa), uA);
  else gl_FragColor = linearToOutputTexel(vec4(mix(vec3(.04, .05, .1), c, aa), mix(.18 * m, 1., aa) * uA)); // 页面贴图是线性颜色，要转成屏幕颜色
}` });
  const GX = 20, GZ = 8, q0 = new THREE.Vector3(), q1 = new THREE.Vector3();
  const sides = [[pageTex, 0, -1], [pageTexR, W, 1]].map(([map, off, k]) => { const geo = new THREE.PlaneGeometry(W, D, GX, GZ), m = new THREE.Mesh(geo, makeMat(map, off)); m.renderOrder = 4; m.visible = false; m.frustumCulled = false; m.layers.set(LIQ_LAYER); root.add(m); return { m, geo, k, off, draped: false }; });
  // 贴着那一页的弧度。左页是上一张纸的背面（离书脊 (1-u)W，往法线反方向抬一点），右页是这一张的正面
  function drape(S, L) { const gp = S.geo.attributes.position, guv = S.geo.attributes.uv, up = S.k * (paper + 0.07); for (let i = 0; i < gp.count; i++) { leafPoint(L, (S.k < 0 ? 1 - guv.getX(i) : guv.getX(i)) * W, 1 - 2 * guv.getY(i), q0, q1); gp.setXYZ(i, q0.x + q1.x * up, q0.y + q1.y * up, q0.z + q1.z * up); } gp.needsUpdate = true; S.geo.computeBoundingSphere(); }
  const fresh = (b, top = true) => { b.tr = 1.3 + Math.random() * 0.9; b.x = 2.4 + Math.random() * (W - 4.8); b.z = top ? 1.8 + Math.random() * 3 : 3 + Math.random() * (FLOOR - 5); b.vx = b.vz = 0; b.r = 0; b.rest = 0; b.out = false; b.seed = Math.random() * 99; b.held = null; b.wait = Math.random() * 2.2; };
  const drops = Array.from({ length: NB }, () => ({})); drops.forEach((b, i) => { fresh(b, false); b.wait = i * 0.12; });
  let on = false, lo = 1e9, hi = -1e9, top = 1e9, bot = -1e9; const LT = new THREE.Vector3();
  function update(dt, n, t, amb = 1) { // amb：静置久了从 1 慢慢变成 0，水珠不再冒新的、不再晃，流到底下停住
    const phi = spreadPhi(spread), Ls = [leaves[spread - 1], leaves[spread]], show = n === spread && phi > 0.985 * PI && Math.abs(Ls[0].wb) < 0.4 && Math.abs(Ls[1].wb) < 0.4;
    U.uA.value = lerp(U.uA.value, show ? 1 : 0, 1 - Math.exp(-dt * (show ? 5 : 22))); on = show;
    // 高光和亮线实时跟着动：电脑上跟鼠标，手机允许读方向后跟着倾斜（像系统界面里的液态玻璃那样）
    { let lx = LIGHT0.x, ly = LIGHT0.y; if (tilt.on && tilt.base) { lx -= (tilt.r - tilt.base[0]) * 1.4; ly += (tilt.d - tilt.base[1]) * 1.4; } else if (ptr && ptr.x >= 0) { lx += (ptr.x / innerWidth * 2 - 1) * 0.45; ly += (ptr.y / innerHeight * 2 - 1) * 0.45; } LT.set(lx, ly, LIGHT0.z).normalize(); const L = U.uL.value; if (L.distanceToSquared(LT) > 1e-8) L.lerp(LT, 1 - Math.exp(-dt * 6)).normalize(); else L.copy(LT); }
    // 哪一页上有水珠（连影子）才画哪一页
    lo = 1e9; hi = -1e9; top = 1e9; bot = -1e9; for (const b of drops) if (b.wait <= 0 && b.r > 0.03) { lo = Math.min(lo, b.x - b.r - 2.5); hi = Math.max(hi, b.x + b.r + 2.5); top = Math.min(top, b.z - b.r - 2.5); bot = Math.max(bot, b.z + b.r + 2.5); }
    U.uBox.value.set(lo, top, hi, bot); // 着色器只算这个框里面
    let any = false;
    sides.forEach((S, i) => { const L = Ls[i], need = i ? hi > W : lo < W; S.m.visible = U.uA.value > 0.02 && L.visible && need; if (!S.m.visible) { S.draped = false; return; } any = true; if (!S.draped || L.dirty) { S.draped = true; drape(S, L); } });
    if (!any && U.uA.value <= 0.02) return;
    for (const b of drops) {
      if (b.wait > 0) { b.wait -= dt; continue; }
      b.r = lerp(b.r, b.out ? 0 : b.tr * (b.held ? 1.1 : 1), 1 - Math.exp(-dt * (b.out ? 4 : b.held ? 9 : 5))); // 按住时鼓起一点
      if (b.out && b.r < 0.06) { fresh(b); continue; }
      if (b.held) { const ox = b.x, oz = b.z, k = 1 - Math.exp(-dt * 13); b.x = lerp(b.x, b.held[0], k); b.z = lerp(b.z, b.held[1], k); b.vx = lerp(b.vx, (b.x - ox) / Math.max(dt, 1e-3), 0.3); b.vz = lerp(b.vz, (b.z - oz) / Math.max(dt, 1e-3), 0.3); b.rest = 0; continue; }
      const slip = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * 1.1 + b.seed), 2); // 走走停停
      b.vx += (G.x * 8.5 * slip + Math.sin(t * 0.7 + b.seed * 3) * 0.8) * amb * dt; b.vz += G.z * 8.5 * slip * amb * dt; const dr = Math.exp(-dt * 2.6); b.vx *= dr; b.vz *= dr;
      if (amb === 0 && Math.abs(b.vx) + Math.abs(b.vz) < 1e-3) { b.vx = 0; b.vz = 0; }
      b.x += b.vx * dt * amb; b.z += b.vz * dt * amb; // 静置久了慢慢停在原地
      if (amb > 0) for (const o of drops) if (o !== b && o.r > 0.3 && o.wait <= 0) { const dx = b.x - o.x, dz = b.z - o.z, dd = Math.hypot(dx, dz) || 1, R = (b.r + o.r) * 0.82; if (dd < R) { const f = (R - dd) * 14 * amb * dt; b.vx += dx / dd * f * 4; b.vz += dz / dd * f * 4; } else if (dd < R + 1) { b.vx -= dx / dd * 6 * amb * dt; b.vz -= dz / dd * 6 * amb * dt; } }
      const e = b.r + 0.35; if (b.x < e) { b.x = e; b.vx *= -0.2; } if (b.x > 2 * W - e) { b.x = 2 * W - e; b.vx *= -0.2; } if (b.z < e) { b.z = e; b.vz *= -0.2; } if (b.z > FLOOR - b.r) { b.z = lerp(b.z, FLOOR - b.r, 1 - Math.exp(-dt * 12)); b.vz = Math.min(b.vz * 0.2, 0); }
      // 流到边上停住，过一会儿缩掉，从上面再长出一颗
      if (Math.hypot(b.vx, b.vz) < 0.6) b.rest += dt; if (b.rest > 1.6 + (b.seed % 2.5) && amb > 0.5) b.out = true;
    }
    const breathe = (b) => { b.puff = (b.puff || 0) * Math.exp(-dt * 5); if (b.puff < 1e-5) b.puff = 0; return 1 + 0.025 * amb * Math.sin(t * 2.4 + b.seed) + b.puff * Math.sin(t * 24); };
    drops.forEach((b, i) => {
      const v = Math.hypot(b.vx, b.vz), st = Math.min(v * 0.045, 0.9), r = b.r * breathe(b);
      b.glow = lerp(b.glow || 0, b.held ? 1 : 0, 1 - Math.exp(-dt * (b.held ? 10 : 3))); if (!b.held && b.glow < 1e-4) b.glow = 0; const gw = Math.min(1, Math.max(b.glow, (b.puff || 0) * 5)); // 按住、点一下时发亮
      U.uC.value[i].set(b.x, b.z, r * (1 - st * 0.12), gw);
      U.uC.value[NB + i].set(b.x - (v > 0.01 ? b.vx / v : 0) * r * st * 1.5, b.z - (v > 0.01 ? b.vz / v : 0) * r * st * 1.5, v > 0.4 ? r * (0.78 - st * 0.3) : 0, gw);
    });
  }
  return { meshes: sides.map((S) => S.m), // 主循环闲下来时先把它们的着色器准备好
   
    drops, update, isOn: () => on,
    // 这一帧要不要画水珠层；要画的话，水珠在屏幕上大概占哪一块（世界坐标的 8 个角，主循环拿去投影）
    drawing: () => sides.some((S) => S.m.visible),
    corners(out) {
      out.length = 0; if (lo > hi) return out;
      for (const S of sides) { if (!S.m.visible) continue; const L = leaves[spread - 1 + (S.k > 0 ? 1 : 0)];
        for (const x of [lo, hi]) for (const z of [top, bot]) { const sx = clamp(x - S.off, 0, W), s2 = S.k < 0 ? W - sx : sx; leafPoint(L, s2, clamp(z / D, 0, 1) * 2 - 1, q0, q1); out.push(S.m.parent.localToWorld(q0.clone())); } }
      return out;
    },
    at(x, z) { if (!on) return null; let best = null, bd = 1e9; for (const b of drops) { const d = Math.hypot(x + W - b.x, z + D / 2 - b.z) - b.r; if (b.r > 0.4 && d < 0.8 && d < bd) { bd = d; best = b; } } return best; },
    drag(b, x, z) { b.out = false; b.held = [clamp(x + W, 1, 2 * W - 1), clamp(z + D / 2, 1, D - 1)]; },
    release(b) { b.held = null; }, poke(b) { b.puff = 0.16; b.vz -= 9; b.vx += (Math.random() - 0.5) * 12; },
  };
}

// ------------------------------------------------------------------ 笑声：合成的，没有版权问题
// 锯齿波过三个「啊」的共振峰，前面加一点气声，就是一个「哈」
export function laugh(ctx, out, n = 5, pitch = 1, gain = 0.5) {
  if (!ctx) return; const t0 = ctx.currentTime + 0.02, rate = 0.15 + Math.random() * 0.02;
  if (!laugh.noise || laugh.noise.sampleRate !== ctx.sampleRate) { const b = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; laugh.noise = b; }
  const bus = ctx.createGain(); bus.gain.value = gain; bus.connect(out || ctx.destination);
  for (let i = 0; i < n; i++) {
    const t = t0 + i * rate, f0 = 330 * pitch * Math.pow(0.955, i) * (0.97 + Math.random() * 0.06), len = 0.1 + (i === n - 1 ? 0.07 : 0), vol = 1 - i / n * 0.45;
    const ns = ctx.createBufferSource(); ns.buffer = laugh.noise; const nb = ctx.createBiquadFilter(); nb.type = 'bandpass'; nb.frequency.value = 1500 * pitch; nb.Q.value = 0.7; const ng = ctx.createGain();
    ng.gain.setValueAtTime(0, t - 0.015 < 0 ? 0 : t - 0.015); ng.gain.linearRampToValueAtTime(0.16 * vol, t + 0.012); ng.gain.exponentialRampToValueAtTime(0.0005, t + 0.075); ns.connect(nb); nb.connect(ng); ng.connect(bus); ns.start(t - 0.015); ns.stop(t + 0.1);
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0 * 1.12, t); o.frequency.exponentialRampToValueAtTime(f0 * 0.84, t + len);
    const og = ctx.createGain(); og.gain.setValueAtTime(0, t); og.gain.linearRampToValueAtTime(vol, t + 0.016); og.gain.setValueAtTime(vol, t + len * 0.45); og.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(og); o.start(t); o.stop(t + len + 0.02);
    const pk = Math.pow(pitch, 0.4); for (const [f, q, a] of [[900, 7, 1.0], [1380, 9, 0.6], [3000, 10, 0.22]]) { const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f * pk; b.Q.value = q; const g = ctx.createGain(); g.gain.value = a; og.connect(b); b.connect(g); g.connect(bus); }
  }
  setTimeout(() => bus.disconnect(), (n * rate + 0.6) * 1000);
}

// ------------------------------------------------------------------ 音乐
// 一首曲子切成轻、完整两段循环，120 拍每分钟，同时起拍，只调两段的音量。文件里循环段前后各多留半秒一样的内容，循环点听不出来
// 打包版的声音写在网页里（data: 开头），有的浏览器双击打开时不让 fetch，所以自己解
export async function audioBytes(u) { if (!u.startsWith('data:')) return (await fetch(u)).arrayBuffer(); const b = atob(u.slice(u.indexOf(',') + 1)), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return a.buffer; }
// 背景音乐：两段八音盒循环（soft 平时、full 热闹的页），开机时按音符算成一段声音，不用任何音频文件。
// 旋律是这里自己写的四和弦进行：C – Am – F – G。改 SONG 就能换曲子
const SONG = {
  soft: { bpm: 72, bars: 8, chords: ['C', 'Am', 'F', 'G', 'C', 'Am', 'Dm', 'G'], mel: [[0, 'E5', 2], [2, 'G5', 1], [3, 'E5', 1], [4, 'C5', 3], [8, 'A4', 2], [10, 'C5', 1], [11, 'E5', 1], [12, 'D5', 4], [16, 'F5', 2], [18, 'E5', 1], [19, 'D5', 1], [20, 'C5', 3], [24, 'D5', 2], [26, 'B4', 2], [28, 'G4', 4], [32, 'E5', 2], [34, 'G5', 1], [35, 'C6', 1], [36, 'B5', 3], [40, 'A5', 2], [42, 'G5', 1], [43, 'E5', 1], [44, 'F5', 4], [48, 'D5', 2], [50, 'F5', 1], [51, 'A5', 1], [52, 'G5', 2], [54, 'F5', 2], [56, 'D5', 3], [59, 'B4', 1], [60, 'C5', 4]] },
  full: { bpm: 120, bars: 16, chords: ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G', 'C', 'G', 'Am', 'F', 'Dm', 'G', 'C', 'C'], mel: [[0, 'G5', 1], [1, 'E5', 1], [2, 'G5', 1], [3, 'C6', 1], [4, 'B5', 2], [6, 'G5', 2], [8, 'A5', 1], [9, 'C6', 1], [10, 'A5', 1], [11, 'E5', 1], [12, 'F5', 2], [14, 'A5', 2], [16, 'G5', 1], [17, 'E5', 1], [18, 'C5', 1], [19, 'E5', 1], [20, 'D5', 2], [22, 'B4', 2], [24, 'C5', 1], [25, 'D5', 1], [26, 'E5', 1], [27, 'F5', 1], [28, 'G5', 4], [32, 'E6', 1], [33, 'D6', 1], [34, 'C6', 1], [35, 'G5', 1], [36, 'B5', 2], [38, 'D6', 2], [40, 'C6', 1], [41, 'A5', 1], [42, 'E5', 1], [43, 'A5', 1], [44, 'F5', 2], [46, 'C6', 2], [48, 'D6', 2], [50, 'A5', 2], [52, 'B5', 2], [54, 'D6', 2], [56, 'C6', 4], [60, 'G5', 2], [62, 'C6', 2]] },
};
const hz = (n) => { const m = /^([A-G])(#?)(\d)$/.exec(n), k = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0); return 440 * 2 ** ((k + (+m[3] + 1) * 12 - 69) / 12); };
// 只做算术，不碰页面上的任何东西：整段放进后台线程里跑（见 renderSong）。里面不能用外面的变量
function songPCM(sr, { bpm, bars, chords, mel }) {
  const CHORD = { C: ['C3', 'E4', 'G4', 'C5'], Am: ['A2', 'E4', 'A4', 'C5'], F: ['F2', 'F4', 'A4', 'C5'], G: ['G2', 'D4', 'G4', 'B4'], Dm: ['D3', 'F4', 'A4', 'D5'] };
  const hz = (n) => { const m = /^([A-G])(#?)(\d)$/.exec(n), k = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0); return 440 * 2 ** ((k + (+m[3] + 1) * 12 - 69) / 12); };
  const beat = 60 / bpm, len = bars * 4 * beat, N = Math.ceil((len + 0.5 + 3) * sr), L = new Float32Array(N), R = new Float32Array(N);
  // 八音盒的一个音：基音加几个泛音，泛音衰减得快；左右声道略微错开。衰减的正弦用递推算，不用每个点都算一次 sin 和 exp
  const box = (t, f, v, pan = 0) => { const i0 = Math.floor((0.5 + t) * sr), dec = 1.9; for (const [m, a, k] of [[1, 1, dec], [2.005, 0.22, dec * 0.5], [4.2, 0.1, 0.22], [6.9, 0.04, 0.1]]) { const w = 2 * Math.PI * f * m / sr, n = Math.min(N - i0, Math.floor(k * 4 * sr)), r = Math.exp(-1 / (k * sr)), c1 = 2 * r * Math.cos(w), c2 = r * r, gl = v * a * (1 - pan), gr = v * a * (1 + pan); let y0 = 0, y1 = r * Math.sin(w); for (let j = 0; j < n; j++) { const x = j < 40 ? y0 * j / 40 : y0; L[i0 + j] += x * gl; R[i0 + j] += x * gr; const y2 = c1 * y1 - c2 * y0; y0 = y1; y1 = y2; } } };
  chords.forEach((c, b) => { const [bass, ...up] = CHORD[c].map(hz); box(b * 4 * beat, bass, 0.2, -0.2); [0, 1, 2, 3].forEach((q) => box((b * 4 + q + 0.5) * beat, up[q % 3], 0.07, q % 2 ? 0.25 : -0.25)); });
  for (const [s16, n] of mel) box(s16 * beat * (bars * 4 / 64), hz(n), 0.16, 0.1);
  // 循环接缝：尾巴上的余音叠回开头，循环听不出断点
  const loopN = Math.floor(len * sr), o = Math.floor(0.5 * sr); for (let j = o + loopN; j < N; j++) { L[j - loopN] += L[j]; R[j - loopN] += R[j]; }
  return { L: L.slice(0, o + loopN + 1), R: R.slice(0, o + loopN + 1), len };
}
// 在后台线程里算；开不了后台线程（个别内置浏览器、本地文件）就在这里算
let songJob = null;
function songOff(sr, song) {
  if (!songJob) { const u = URL.createObjectURL(new Blob([`const f = ${songPCM.toString()}; onmessage = (e) => { const r = f(e.data.sr, e.data.song); postMessage({ id: e.data.id, r }, [r.L.buffer, r.R.buffer]); };`], { type: 'text/javascript' })), w = (() => { try { return new Worker(u); } finally { setTimeout(() => URL.revokeObjectURL(u), 10000); } })(), wait = new Map(); let id = 0; w.onmessage = (e) => { wait.get(e.data.id)?.[0](e.data.r); wait.delete(e.data.id); if (!wait.size) { w.terminate(); songJob = null; } }; w.onerror = (e) => { e.preventDefault?.(); songJob = { bad: true, run: () => Promise.reject(new Error('worker')) }; for (const [, no] of wait.values()) no(new Error('worker')); wait.clear(); }; songJob = { run: (sr, song) => new Promise((ok, no) => { wait.set(++id, [ok, no]); w.postMessage({ id, sr, song }); }) }; }
  return songJob.run(sr, song);
}
async function renderSong(ctx, song) {
  const sr = ctx.sampleRate; let r; try { r = await songOff(sr, song); } catch (e) { r = songPCM(sr, song); }
  const buf = ctx.createBuffer(2, r.L.length, sr); buf.getChannelData(0).set(r.L); buf.getChannelData(1).set(r.R); return { buf, len: r.len };
}
// 最后一页的八音盒小曲。melody：[音名, 几拍]，音名带八度（C5 是中央 C 上面那个 C），null 是休止；chords：[从第几拍开始, 三个音]
// 想加一首：照着格式写一个，在内容文件的 pages.finale.tune 里写它的名字
export const TUNES = {
  // 《生日快乐》，曲子早就进了公有领域，声音是现场合成的
  birthday: {
    beat: 0.5,
    melody: [['D5', .75], ['D5', .25], ['E5', 1], ['D5', 1], ['G5', 1], ['F#5', 2], ['D5', .75], ['D5', .25], ['E5', 1], ['D5', 1], ['A5', 1], ['G5', 2], ['D5', .75], ['D5', .25], ['D6', 1], ['B5', 1], ['G5', 1], ['F#5', 1], ['E5', 1], ['C6', .75], ['C6', .25], ['B5', 1], ['G5', 1], ['A5', 1], ['G5', 3]],
    chords: [[1, ['G3', 'B3', 'D4']], [4, ['D3', 'C4', 'F#4']], [7, ['D3', 'C4', 'F#4']], [10, ['G3', 'B3', 'D4']], [13, ['G3', 'B3', 'D4']], [16, ['C3', 'C4', 'E4']], [19, ['G3', 'B3', 'D4']], [21, ['D3']], [22, ['G3', 'B3', 'D4']]],
  },
  // 纪念日用的：本项目原创的一小段三拍子，C 大调
  anniversary: {
    beat: 0.42,
    melody: [['G4', 1], ['C5', 1], ['E5', 1], ['G5', 2], ['E5', 1], ['F5', 1], ['E5', 1], ['D5', 1], ['C5', 3], ['A4', 1], ['D5', 1], ['F5', 1], ['A5', 2], ['G5', 1], ['E5', 1], ['D5', 1], ['B4', 1], ['C5', 3],
      ['E5', 1], ['G5', 1], ['C6', 1], ['B5', 2], ['A5', 1], ['G5', 1], ['F5', 1], ['E5', 1], ['D5', 3], ['F5', 1], ['E5', 1], ['D5', 1], ['G5', 2], ['B4', 1], ['C5', 4]],
    chords: [[0, ['C3', 'G3', 'E4']], [3, ['C3', 'G3', 'E4']], [6, ['F3', 'C4', 'A4']], [9, ['C3', 'G3', 'E4']], [12, ['D3', 'A3', 'F4']], [15, ['F3', 'C4', 'A4']], [18, ['G3', 'D4', 'B4']], [21, ['C3', 'G3', 'E4']],
      [24, ['C3', 'G3', 'E4']], [27, ['E3', 'B3', 'G4']], [30, ['F3', 'C4', 'A4']], [33, ['G3', 'D4', 'B4']], [36, ['D3', 'A3', 'F4']], [39, ['G3', 'D4', 'B4']], [42, ['C3', 'G3', 'E4']]],
  },
  // 圣诞限定：《Jingle Bells》副歌（1857 年公有领域），G 大调八音盒
  christmas: {
    beat: 0.34,
    melody: [
      ['B4', 1], ['B4', 1], ['B4', 2], ['B4', 1], ['B4', 1], ['B4', 2],
      ['B4', 1], ['D5', 1], ['G4', 1.5], ['A4', 0.5], ['B4', 4],
      ['C5', 1], ['C5', 1], ['C5', 1.5], ['C5', 0.5], ['C5', 1], ['B4', 1], ['B4', 1], ['B4', 0.5], ['B4', 0.5],
      ['B4', 1], ['A4', 1], ['A4', 1], ['B4', 1], ['A4', 2], ['D5', 2],
      ['B4', 1], ['B4', 1], ['B4', 2], ['B4', 1], ['B4', 1], ['B4', 2],
      ['B4', 1], ['D5', 1], ['G4', 1.5], ['A4', 0.5], ['B4', 4],
      ['C5', 1], ['C5', 1], ['C5', 1.5], ['C5', 0.5], ['C5', 1], ['B4', 1], ['B4', 1], ['B4', 0.5], ['B4', 0.5],
      ['D5', 1], ['D5', 1], ['C5', 1], ['A4', 1], ['G4', 4],
    ],
    chords: [
      [0, ['G3', 'B3', 'D4']], [4, ['G3', 'B3', 'D4']], [8, ['G3', 'B3', 'D4']], [12, ['G3', 'B3', 'D4']],
      [16, ['C3', 'E4', 'G4']], [20, ['G3', 'B3', 'D4']], [24, ['A3', 'C#4', 'E4']], [28, ['D3', 'F#4', 'A4']],
      [32, ['G3', 'B3', 'D4']], [36, ['G3', 'B3', 'D4']], [40, ['G3', 'B3', 'D4']], [44, ['G3', 'B3', 'D4']],
      [48, ['C3', 'E4', 'G4']], [52, ['G3', 'B3', 'D4']], [56, ['D3', 'F#4', 'A4']], [60, ['G3', 'B3', 'D4']],
    ],
  },
  // 新年限定：本项目原创 C 大调五声欢快八音盒小曲
  newyear: {
    beat: 0.36,
    melody: [
      ['G5', 1], ['A5', 1], ['C6', 2], ['A5', 1], ['G5', 1], ['E5', 2],
      ['D5', 1], ['E5', 1], ['G5', 1], ['A5', 1], ['G5', 4],
      ['E5', 1], ['G5', 1], ['A5', 1], ['G5', 1], ['E5', 1], ['D5', 1], ['C5', 2],
      ['D5', 1], ['E5', 1], ['G5', 1], ['E5', 1], ['D5', 4],
      ['G5', 1], ['A5', 1], ['C6', 2], ['D6', 1], ['C6', 1], ['A5', 2],
      ['G5', 1], ['A5', 1], ['G5', 1], ['E5', 1], ['C5', 4],
    ],
    chords: [
      [0, ['C3', 'G3', 'E4']], [4, ['C3', 'G3', 'E4']], [8, ['G3', 'D4', 'B4']], [12, ['C3', 'G3', 'E4']],
      [16, ['A2', 'E4', 'C5']], [20, ['F3', 'C4', 'A4']], [24, ['G3', 'D4', 'B4']], [28, ['G3', 'D4', 'B4']],
      [32, ['C3', 'G3', 'E4']], [36, ['F3', 'C4', 'A4']], [40, ['G3', 'D4', 'B4']], [44, ['C3', 'G3', 'E4']],
    ],
  },
  // 毕业、告别用：《友谊地久天长》，苏格兰民歌，公有领域，G 大调
  auldlangsyne: {
    beat: 0.44,
    melody: [['D4', 1],
      ['G4', 1.5], ['G4', .5], ['G4', 1], ['B4', 1], ['A4', 1.5], ['G4', .5], ['A4', 1], ['B4', 1], ['G4', 1.5], ['G4', .5], ['B4', 1], ['D5', 1], ['E5', 3], ['E5', 1],
      ['D5', 1.5], ['B4', .5], ['B4', 1], ['G4', 1], ['A4', 1.5], ['G4', .5], ['A4', 1], ['B4', 1], ['G4', 1.5], ['E4', .5], ['E4', 1], ['D4', 1], ['G4', 3], ['E5', 1],
      ['D5', 1.5], ['B4', .5], ['B4', 1], ['G4', 1], ['A4', 1.5], ['G4', .5], ['A4', 1], ['E5', 1], ['D5', 1.5], ['B4', .5], ['B4', 1], ['D5', 1], ['E5', 3], ['G5', 1],
      ['D5', 1.5], ['B4', .5], ['B4', 1], ['G4', 1], ['A4', 1.5], ['G4', .5], ['A4', 1], ['B4', 1], ['G4', 1.5], ['E4', .5], ['E4', 1], ['D4', 1], ['G4', 4]],
    chords: ['G', 'D', 'G', 'C', 'G', 'D', 'C', 'G', 'G', 'D', 'G', 'C', 'G', 'D', 'C', 'G'].map((c, i) => [1 + i * 4, { G: ['G3', 'B3', 'D4'], D: ['D3', 'A3', 'F#4'], C: ['C3', 'G3', 'E4'] }[c]]),
  },
  // 安静一点的圣诞：《平安夜》（1818 年，公有领域），C 大调三拍子
  silentnight: {
    beat: 0.42,
    melody: [['G4', 1.5], ['A4', .5], ['G4', 1], ['E4', 3], ['G4', 1.5], ['A4', .5], ['G4', 1], ['E4', 3], ['D5', 2], ['D5', 1], ['B4', 3], ['C5', 2], ['C5', 1], ['G4', 3],
      ['A4', 2], ['A4', 1], ['C5', 1.5], ['B4', .5], ['A4', 1], ['G4', 1.5], ['A4', .5], ['G4', 1], ['E4', 3], ['A4', 2], ['A4', 1], ['C5', 1.5], ['B4', .5], ['A4', 1], ['G4', 1.5], ['A4', .5], ['G4', 1], ['E4', 3],
      ['D5', 2], ['D5', 1], ['F5', 1.5], ['D5', .5], ['B4', 1], ['C5', 3], ['E5', 3], ['C5', 1.5], ['G4', .5], ['E4', 1], ['G4', 1.5], ['F4', .5], ['D4', 1], ['C4', 3]],
    chords: [...'CCCCGGCCFFCCFFCCGGCCCGC'].map((c, i) => [i * 3, { C: ['C3', 'G3', 'E4'], G: ['G3', 'B3', 'F4'], F: ['F3', 'C4', 'A4'] }[c]]),
  },
};
export class Music {
  constructor() { this.mode = 'soft'; this.duckK = 1; this.muted = false; this.off = false; }
  async load(ctx) {
    if (this.busy || !ctx) return; this.busy = true; this.ctx = ctx;
    this.out = ctx.createGain(); this.out.gain.value = 0; this.out.connect(ctx.destination);
    const keys = ['soft', 'full'], songs = await Promise.all(keys.map((k) => renderSong(ctx, SONG[k]))), t = ctx.currentTime + 0.1; this.g = {}; // 两段都算好了再一起开始，拍子对得上
    for (const [i, k] of keys.entries()) { const { buf, len } = songs[i], s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; s.loop = true; s.loopStart = 0.5; s.loopEnd = 0.5 + len; g.gain.value = 0; s.connect(g); g.connect(this.out); s.start(t); this.g[k] = g; }
    this.apply(1.6);
  }
  get playing() { return !!this.g && !this.muted && !this.off && !this.tune; } // 真的在出声：按钮条上的音符跟着晃
  apply(sec = 1.2) {
    if (this.onChange) this.onChange();
    if (!this.g) return; const t = this.ctx.currentTime, to = (p, v) => p.setTargetAtTime(v, t, sec / 3);
    to(this.out.gain, this.muted || this.off || this.tune ? 0 : this.duckK); to(this.g.soft.gain, this.mode === 'soft' ? 0.36 : 0); to(this.g.full.gain, this.mode === 'full' ? 0.19 : 0);
  }
  set(mode) { if (mode !== this.mode) { this.mode = mode; this.apply(2); } }
  duck(k) { if (k !== this.duckK) { this.duckK = k; this.apply(0.6); } }
  setMuted(m) { this.muted = m; this.apply(0.3); if (m) this.stopTune(); }
  toggle() { this.off = !this.off; this.apply(0.5); if (this.off) this.stopTune(); return this.off; }
  // 最后一页的八音盒小曲。name 是 TUNES 里的名字，内容文件里 finale.tune 选哪首
  playTune(name) {
    const T = TUNES[name], ctx = this.ctx; if (!T || !ctx || this.muted || this.off || this.tune) return;
    const bus = ctx.createGain(); bus.gain.value = 0.5; bus.connect(ctx.destination); const beat = T.beat, t0 = ctx.currentTime + 0.35;
    const box = (f, t, v, dec = 1.7) => { for (const [m, a, k] of [[1, 1, dec], [2.005, 0.22, dec * 0.5], [4.2, 0.12, 0.22], [6.9, 0.05, 0.1]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + k); o.connect(g); g.connect(bus); o.start(t); o.stop(t + k + 0.02); } };
    let b = 0; for (const [k, d] of T.melody) { if (k) box(hz(k), t0 + b * beat, 0.3); b += d; }
    // 伴奏：每小节一个和弦，三个音一拍一个往上走
    T.chords.forEach(([at, notes]) => notes.forEach((k, j) => box(hz(k), t0 + (at + j) * beat, j ? 0.07 : 0.13, 1.1)));
    this.tune = bus; this.apply(0.5); if (this.onChange) this.onChange(); this.tuneEnd = setTimeout(() => this.stopTune(), (b * beat + 1.2) * 1000);
  }
  stopTune() { if (!this.tune) return; clearTimeout(this.tuneEnd); const g = this.tune; this.tune = null; g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15); setTimeout(() => g.disconnect(), 900); this.apply(2); }
}
