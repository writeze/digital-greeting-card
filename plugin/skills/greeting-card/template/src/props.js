// 桌上能玩的两样东西：一只镭射贴纸封口的信封，一张镭射贴纸。
// · 信封：点一下，封口揭开、翻盖打开、信纸抽出来一截；再点一下收回去。信纸上的字取封面那一行名字，不另外编内容。
// · 贴纸张：点一枚，它飞到这一页的空处贴好；也可以按住拖到书页上想贴的地方。揭走以后留下印好的轮廓，点空着的位置能收回来。
// 位置（横屏、竖屏各一套）和「合着书时让到哪边」由 desk.js 管，这里只管东西本身。
import * as THREE from 'three';
import B from '../content/book.js';
import * as C from './content.js';
import { applyFoil } from './foil.js';
import { LASER, laserArt } from './foil-art.js';

const PI = Math.PI, HALF = PI / 2, EN = B.lang === 'en', { W, D } = C.BOOK;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t), out3 = (t) => 1 - (1 - t) ** 3;
const K = 48; // 图的精度：每厘米多少像素
const PAPER = '#f7f0e1', EDGE = 'rgba(120,92,58,0.30)';
const grain = (g, w, h, n, a) => { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${a})` : `rgba(90,64,36,${a * 0.6})`; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1); } };

export function buildProps({ desk, texOf, recast = () => {}, sound = () => {}, onTake = () => {}, onReturn = () => {}, spot = () => null }) {
  const { group, lam, clickable, mover } = desk.kit, cast = (m, on = true) => { m.castShadow = on; m.receiveShadow = true; return m; };
  const maskOf = (c) => { const t = texOf(c, false, 0); t.colorSpace = THREE.NoColorSpace; return t; };
  const laserMats = new Map();
  function laserMat(kind) { // 每款一份材质，桌上、手里用的是同一份
    if (laserMats.has(kind)) return laserMats.get(kind); const a = laserArt(kind);
    const m = new THREE.MeshLambertMaterial({ map: texOf(a.map, false, 0), transparent: true, alphaTest: 0.02, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    applyFoil(m, maskOf(a.mask), { cells: [30, 30], facet: 0.2 }); laserMats.set(kind, m); return m;
  }
  // 贴纸背面：白色底纸，只借正面的轮廓
  function backMat(kind) { const m = new THREE.MeshLambertMaterial({ map: laserMat(kind).map, color: '#f3eee2', side: THREE.BackSide, transparent: true, alphaTest: 0.3 }); m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = diffuse;'); }; return m; }
  const list = [], OLD = desk.P.kind === 'study', aged = (g, col) => { if (OLD) g.traverse((m) => { if (m.isMesh && m.material.isMeshLambertMaterial && m.material.map && !m.material.transparent) m.material.color.set(col); }); };
  // 纸很薄，投不出影子：下面垫一圈画好的软影子
  const shade = (() => { const c = C.cv(128, 128), q = c.getContext('2d'); q.fillStyle = '#fff'; q.shadowColor = '#fff'; q.shadowBlur = 18; q.shadowOffsetX = 200; q.fillRect(-200 + 22, 22, 84, 84); return texOf(c, false, 0); })();
  function under(g, w, h, a = 0.42) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 128 / 84, h * 128 / 84).rotateX(-HALF), new THREE.MeshBasicMaterial({ map: shade, color: desk.P.shadow, transparent: true, opacity: a, depthWrite: false })); m.position.set(0.28, 0.02, 0.22); g.add(m); return m; }

  // ================================================================ 信封
  const env = (() => {
    const w = 9.0, h = 6.5, fh = 4.0, cloth = C.TH.cover.cloth, g = new THREE.Group(); group.add(g);
    const lining = (q, cw, ch) => { // 内衬：书封面的布色，压一层细斜格
      q.fillStyle = cloth; q.fillRect(0, 0, cw, ch); q.strokeStyle = 'rgba(255,255,255,0.20)'; q.lineWidth = 2; for (let x = -ch; x < cw + ch; x += 22) { q.beginPath(); q.moveTo(x, 0); q.lineTo(x + ch, ch); q.moveTo(x + ch, 0); q.lineTo(x, ch); q.stroke(); }
      q.fillStyle = 'rgba(255,246,222,0.75)'; for (let y = 0; y <= ch; y += 22) for (let x = (y / 22) % 2 ? 11 : 0; x <= cw; x += 22) { q.beginPath(); q.arc(x, y + 11, 1.9, 0, 7); q.fill(); }
    };
    const flapPath = (q, cw, ch, m = 0) => { const r = 0.62 * K, tx = cw / 2, a = Math.atan2(ch, cw / 2), dx = Math.cos(a) * r, dy = Math.sin(a) * r; q.beginPath(); q.moveTo(m * 1.9, m * 0.6); q.lineTo(cw - m * 1.9, m * 0.6); q.lineTo(tx + dx, ch - dy - m); q.quadraticCurveTo(tx, ch - m, tx - dx, ch - dy - m); q.closePath(); };
    const inside = C.art('desk:env-in', w * K, h * K, (q, cw, ch) => { q.fillStyle = PAPER; q.fillRect(0, 0, cw, ch); q.save(); q.beginPath(); q.rect(0.3 * K, 0.12 * K, cw - 0.6 * K, ch * 0.72); q.clip(); lining(q, cw, ch); q.restore(); const s = q.createLinearGradient(0, 0, 0, ch * 0.5); s.addColorStop(0, 'rgba(30,18,8,0)'); s.addColorStop(1, 'rgba(30,18,8,0.34)'); q.fillStyle = s; q.fillRect(0, 0, cw, ch); });
    const pocket = C.art('desk:env-front', w * K, h * K, (q, cw, ch) => {
      const cx = cw / 2, vy = ch * 0.56, by = ch * 0.47;
      q.fillStyle = PAPER; q.beginPath(); q.moveTo(0, 0); q.lineTo(cx, vy); q.lineTo(cw, 0); q.lineTo(cw, ch); q.lineTo(0, ch); q.closePath(); q.fill(); q.save(); q.clip();
      for (const s of [-1, 1]) { const gr = q.createLinearGradient(cx + s * cx, 0, cx, 0); gr.addColorStop(0, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(120,92,58,0.10)'); q.fillStyle = gr; q.beginPath(); q.moveTo(cx + s * cx, 0); q.lineTo(cx, vy); q.lineTo(cx + s * cx, ch); q.fill(); }
      // 下面那片折上来，压在左右两片上
      q.shadowColor = 'rgba(80,54,24,0.42)'; q.shadowBlur = 12; q.shadowOffsetY = -3; q.fillStyle = '#faf4e7'; q.beginPath(); q.moveTo(-4, ch + 4); q.lineTo(cx - 34, by + 26); q.quadraticCurveTo(cx, by - 6, cx + 34, by + 26); q.lineTo(cw + 4, ch + 4); q.closePath(); q.fill(); q.shadowColor = 'transparent';
      q.restore(); q.strokeStyle = 'rgba(255,255,255,0.85)'; q.lineWidth = 2; q.beginPath(); q.moveTo(0, 1); q.lineTo(cx, vy + 1); q.lineTo(cw, 1); q.stroke();
      q.save(); q.globalCompositeOperation = 'source-atop'; grain(q, cw, ch, 2600, 0.10); q.restore();
    });
    const flapOut = C.art('desk:env-flap', w * K, fh * K, (q, cw, ch) => { flapPath(q, cw, ch, 1); q.fillStyle = '#fbf5e8'; q.fill(); q.save(); q.clip(); const gr = q.createLinearGradient(0, 0, 0, ch); gr.addColorStop(0, 'rgba(120,92,58,0.16)'); gr.addColorStop(0.12, 'rgba(255,255,255,0.3)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, cw, ch); grain(q, cw, ch, 1500, 0.10); q.restore(); flapPath(q, cw, ch, 2); q.strokeStyle = EDGE; q.lineWidth = 2; q.stroke(); });
    const flapIn = C.art('desk:env-flapin', w * K, fh * K, (q, cw, ch) => { flapPath(q, cw, ch, 1); q.fillStyle = PAPER; q.fill(); q.save(); flapPath(q, cw, ch, 13); q.clip(); lining(q, cw, ch); q.restore(); });
    const lw = w - 1.0, lh = h - 0.7, letterArt = C.art('desk:letter', lw * K, lh * K, (q, cw, ch) => {
      q.fillStyle = '#fffdf6'; q.fillRect(0, 0, cw, ch); q.strokeStyle = cloth; q.globalAlpha = 0.55; q.lineWidth = 2; q.strokeRect(0.26 * K, 0.26 * K, cw - 0.52 * K, ch - 0.52 * K); q.globalAlpha = 1;
      q.fillStyle = '#2b2622'; q.textAlign = 'center'; q.textBaseline = 'middle'; const t = B.cover?.name || ''; let px = 1.35 * K; do { q.font = `${px}px ${EN ? '"Snell Roundhand", "Savoye LET", ' + C.FONT.serifEn : C.FONT.hand}`; px -= 2; } while (q.measureText(t).width > cw - 1.6 * K && px > 16); q.fillText(t, cw / 2, 1.62 * K);
      q.fillStyle = cloth; q.globalAlpha = 0.6; q.fillRect(cw / 2 - 0.9 * K, 2.72 * K, 1.8 * K, 2); q.globalAlpha = 0.22; for (let y = 3.6; y < lh - 0.5; y += 0.72) q.fillRect(0.9 * K, y * K, cw - 1.8 * K, 2); q.globalAlpha = 1; grain(q, cw, ch, 900, 0.08);
    });
    under(g, w, h);
    const puff = (x, z) => 0.10 + 0.34 * (1 - (2 * x / w) ** 2) * (1 - Math.min(1, Math.abs(2 * z / h)) ** 2.4); // 里面有信，中间鼓一点
    const plane = (pw, ph, nx, nz) => new THREE.PlaneGeometry(pw, ph, nx, nz).rotateX(-HALF);
    const mIn = cast(new THREE.Mesh(plane(w, h, 1, 1), lam({ map: texOf(inside, false, 0) }))); mIn.position.y = 0.05; g.add(mIn);
    const letter = new THREE.Group(); g.add(letter); const mL = cast(new THREE.Mesh(plane(lw, lh, 1, 1), lam({ map: texOf(letterArt, false, 0), side: THREE.DoubleSide }))); letter.add(mL);
    const pg = plane(w, h, 14, 10); { const p = pg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, puff(p.getX(i), p.getZ(i))); pg.computeVertexNormals(); }
    g.add(cast(new THREE.Mesh(pg, lam({ map: texOf(pocket, false, 0), alphaTest: 0.5 }))));
    // 翻盖：绕上边转。合着时贴着鼓起来的信封，打开后平放在桌上
    const hinge = new THREE.Group(); hinge.position.set(0, 0.1, -h / 2); g.add(hinge);
    const fg = plane(w, fh, 14, 8), fp0 = fg.attributes.position.array.slice(); { const p = fg.attributes.position; for (let i = 0; i < p.count; i++) { p.setZ(i, p.getZ(i) + fh / 2); fp0[i * 3 + 2] += fh / 2; } }
    hinge.add(cast(new THREE.Mesh(fg, lam({ map: texOf(flapOut, false, 0), alphaTest: 0.5 }))), cast(new THREE.Mesh(fg, lam({ map: texOf(flapIn, false, 0), alphaTest: 0.5, side: THREE.BackSide })), false));
    const SS = 3.1, sealG = new THREE.PlaneGeometry(SS, SS).rotateX(-HALF), seal = new THREE.Group(), sf = new THREE.Mesh(sealG, laserMat('seal')), sb = new THREE.Mesh(sealG, backMat('seal')); sf.renderOrder = 2; sf.receiveShadow = true; seal.add(sf, sb); hinge.add(seal);
    const o = { kind: 'prop', id: 'env', g, open: false, u: 0, y: 0, v: 0, dur: 0.95 }, SZ = fh - 0.95;
    function pose() {
      const f = ease(clamp(o.u / 0.55, 0, 1)), l = ease(clamp((o.u - 0.42) / 0.58, 0, 1)), th = f * (PI - 0.03), p = fg.attributes.position;
      const flat = 1 - f, wave = Math.sin(f * PI) * 0.55; // 翻到一半时纸会弯
      for (let i = 0; i < p.count; i++) { const x = fp0[i * 3], z = fp0[i * 3 + 2]; p.setY(i, (puff(x, z - h / 2) - 0.1 + 0.07) * flat - wave * (z / fh) ** 2); } p.needsUpdate = true; fg.computeVertexNormals();
      hinge.rotation.x = -th; seal.position.set(0, (puff(0, SZ - h / 2) + 0.05) * flat - wave * (SZ / fh) ** 2 + 0.02, SZ); seal.rotation.set(wave * 0.42, 0.22, 0);
      letter.position.set(0, 0.085 + l * 0.3, 0.1 - l * 4.2); letter.rotation.x = l * 0.095;
    }
    if (OLD) { sf.visible = sb.visible = false; const wax = cast(new THREE.Mesh(new THREE.LatheGeometry([[1.24, 0], [1.2, 0.2], [1.02, 0.32], [0.8, 0.3], [0.72, 0.2], [0, 0.2]].map(([x, y]) => new THREE.Vector2(x, y)), 40), new THREE.MeshPhongMaterial({ color: '#7a1c16', specular: '#ffb9a0', shininess: 40 }))); seal.add(wax); const sg = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, r = i % 2 ? 0.17 : 0.56; sg[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const st = new THREE.Mesh(new THREE.ShapeGeometry(sg).rotateX(-HALF), new THREE.MeshPhongMaterial({ color: '#9c2f24', specular: '#ffb9a0', shininess: 40 })); st.position.y = 0.215; seal.add(st); }
    pose(); aged(g, '#f4e8d0');
    o.poke = () => { o.open = !o.open; o.v = 5; sound({ size: 0.34, up: o.open }); setTimeout(() => sound({ size: 0.26, up: !o.open }), 380); };
    o.step = (dt) => {
      const to = o.open ? 1 : 0; if (o.u !== to) { o.u = clamp(o.u + Math.sign(to - o.u) * dt / o.dur, 0, 1); pose(); o.moving = true; } else o.moving = false;
      if (o.v || o.y) { o.v -= 46 * dt; o.y += o.v * dt; if (o.y <= 0) { o.y = 0; o.v = 0; } g.position.y = o.y; }
    };
    g.traverse((m) => { if (m.isMesh) { m.userData.desk = o; clickable.push(m); } });
    o.spots = [OLD ? [-23.8, 8, 0.2] : [-24.5, -4.6, 0.2], [-8.8, 22.8, 0.14]]; o.lay = (tall) => { if (tall || !o.wide) g.scale.setScalar(tall ? 1.12 : 1); };
    o.low = true; o.wide = 5.4; o.deep = 4.2; o.slim = [-3.5, 1.42, 3.9, 5.0]; mover(o, (q, dx, dz) => { q.g.position.x = q.x + dx; q.g.position.z = q.z + dz; }, 5); list.push(o); return o;
  })();

  // ================================================================ 贴纸张
  const PITCH = 3.12, SIZE = 2.95, HEAD = 1.35, PAD = 0.42; // 每枚占的格子、贴纸的大小、上面那条字、四周留白
  const NOTE = EN ? ['HOLO STICKERS', 'Peel one, stick it in the book'] : ['镭射贴纸', '揭一枚，贴进书里'];
  function sheetArt(cols, rows) {
    const w = cols * PITCH + PAD * 2, h = rows * PITCH + PAD + HEAD, tint = C.TH.cover.cloth;
    return { w, h, map: C.art(`desk:sheet${cols}`, w * K, h * K, (q, cw, ch) => {
      const r = 0.5 * K; q.beginPath(); q.roundRect ? q.roundRect(0, 0, cw, ch, r) : q.rect(0, 0, cw, ch); q.fillStyle = '#fbfaf6'; q.fill(); q.save(); q.clip();
      q.fillStyle = 'rgba(70,90,120,0.05)'; for (let x = 0; x < cw; x += 0.5 * K) q.fillRect(x, 0, 1.5, ch); for (let y = 0; y < ch; y += 0.5 * K) q.fillRect(0, y, cw, 1.5);
      q.fillStyle = tint; q.fillRect(0, 0, cw, 0.96 * K); q.fillStyle = '#fffaf0'; q.textBaseline = 'middle'; q.textAlign = 'left'; q.font = `800 ${0.46 * K}px ${C.FONT.sans}`; q.fillText(NOTE[0], 0.5 * K, 0.5 * K); const x1 = 0.5 * K + q.measureText(NOTE[0]).width;
      q.globalAlpha = 0.82; q.textAlign = 'right'; let px = 0.36 * K; const fits = () => { q.font = `500 ${px}px ${C.FONT.sans}`; return q.measureText(NOTE[1]).width <= cw - x1 - 1.0 * K; }; while (!fits() && px > 0.24 * K) px -= 1; if (fits()) q.fillText(NOTE[1], cw - 0.5 * K, 0.51 * K); q.globalAlpha = 1; // 窄的那张放不下英文小字，就不印
      // 每枚下面印好轮廓，揭走以后看得见
      LASER.forEach((kind, i) => {
        const s = cv2(laserArt(kind).map), S = SIZE * K, cx = (PAD + (i % cols + 0.5) * PITCH) * K, cy = (HEAD + (Math.floor(i / cols) + 0.5) * PITCH) * K; if (!s) return;
        q.save(); q.translate(cx, cy); q.globalAlpha = 0.5; q.drawImage(s, -S / 2 - 1.5, -S / 2 - 1.5, S + 3, S + 3); q.restore();
      });
      q.restore(); q.strokeStyle = 'rgba(110,100,86,0.25)'; q.lineWidth = 2; q.beginPath(); q.roundRect ? q.roundRect(1, 1, cw - 2, ch - 2, r) : q.rect(1, 1, cw - 2, ch - 2); q.stroke();
    }) };
  }
  // 一枚贴纸的剪影：外圈浅灰，里面再白一点，看着是切好的一道印
  function cv2(img) { if (img.baked) return null; const c = C.cv(img.width, img.height), g = c.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#c9cdd3'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-atop'; g.save(); g.translate(c.width * 0.025, c.height * 0.025); g.scale(0.95, 0.95); g.shadowColor = '#eef0f2'; g.shadowBlur = 2; g.restore(); return c; }
  const sheet = (() => {
    const g = new THREE.Group(); group.add(g); const forms = [sheetArt(2, 4), sheetArt(4, 2)];
    const paper = forms.map((f, k) => {
      const geo = new THREE.PlaneGeometry(f.w, f.h, 16, 16).rotateX(-HALF), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), q = Math.max(0, (x - f.w / 2) + (z - f.h / 2) + 2.3); p.setY(i, 0.09 + 0.17 * q * q); } geo.computeVertexNormals(); // 右下角翘起来一点
      const m = cast(new THREE.Mesh(geo, lam({ map: texOf(f.map, false, 0), alphaTest: 0.5, side: THREE.DoubleSide }))); m.visible = k === 0; m.add(under(m, f.w, f.h, 0.34)); g.add(m); return m;
    });
    aged(g, '#fbf4e6');
    const o = { kind: 'prop', id: 'sheet', g, form: 0, y: 0, v: 0 }; paper.forEach((m) => { m.userData.desk = o; clickable.push(m); });
    const flat = new THREE.PlaneGeometry(1, 1).rotateX(-HALF), bent = new THREE.PlaneGeometry(1, 1, 10, 10).rotateX(-HALF), b0 = bent.attributes.position.array.slice(), dep = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaTest: 0.5 });
    const home = (i, k = o.form) => { const c = k ? 4 : 2, f = forms[k]; return [PAD + (i % c + 0.5) * PITCH - f.w / 2, 0.14, HEAD + (Math.floor(i / c) + 0.5) * PITCH - f.h / 2]; };
    const its = LASER.map((laser, i) => {
      const m = new THREE.Mesh(flat, laserMat(laser)); m.receiveShadow = true; m.renderOrder = 2; m.scale.setScalar(SIZE); m.position.set(...home(i)); g.add(m);
      const it = { kind: 'prop', id: 'lz', laser, i, m, state: 'on', t: 0 }; m.userData.desk = it; clickable.push(m); return it;
    });
    o.lay = (tall) => { o.form = tall ? 1 : 0; paper.forEach((m, k) => { m.visible = k === o.form; }); its.forEach((it) => { if (it.state === 'on') it.m.position.set(...home(it.i)); }); };
    // 手里、空中那一枚：离开贴纸张，放到桌面坐标里，纸面弯一点
    const cur = { it: null, bend: 0, v: new THREE.Vector3(), tgt: new THREE.Vector3(), a: new THREE.Vector3(), b: new THREE.Vector3() };
    function lift(it) { cur.it = it; it.m.geometry = bent; it.m.castShadow = true; dep.map = it.m.material.map; dep.needsUpdate = true; it.m.customDepthMaterial = dep; group.attach(it.m); it.m.material.depthTest = false; it.m.renderOrder = 30; recast(); }
    function lower(it) { it.m.geometry = flat; it.m.castShadow = false; it.m.material.depthTest = true; it.m.renderOrder = 2; cur.it = null; recast(); }
    function bend(k) { if (Math.abs(k - cur.bend) < 1e-3) return; cur.bend = k; const p = bent.attributes.position; for (let i = 0; i < p.count; i++) { const q = b0[i * 3] * 0.7 + b0[i * 3 + 2] * 0.7; p.setY(i, k * q * q); } p.needsUpdate = true; bent.computeVertexNormals(); }
    const fly = (it, state, x, y, z, rot, size, dur) => { cur.a.copy(it.m.position); cur.b.set(x, y, z); Object.assign(it, { state, t: 0, dur, r0: it.m.rotation.y, r1: rot, s0: it.m.scale.x, s1: size }); };
    o.poke = () => { o.v = 6; sound({ size: 0.2, up: true }); };
    // 点一枚：飞到这一页空着的地方。书合着就只是跳一下
    function tap(it) {
      if (it.state === 'gone') { onReturn(it.laser); return back(it, true); }
      if (it.state !== 'on') return; const p = spot(); if (!p) { o.v = 5; return; }
      sound({ size: 0.2, up: true }); lift(it); fly(it, 'fly', p.x, p.y, p.z, p.rot || 0, p.size, 0.72);
    }
    function grab(it) { if (it.state === 'gone') return false; if (cur.it && cur.it !== it) finish(cur.it); sound({ size: 0.2, up: true }); lift(it); it.state = 'carry'; cur.tgt.copy(it.m.position); cur.tgt.y = 2.2; cur.v.set(0, 0, 0); return true; }
    function drag(x, y, z) { cur.tgt.set(x, y, z); }
    function drop(it, p) { if (it.state !== 'carry') return; if (p) fly(it, 'fly', p.x, p.y, p.z, it.m.rotation.y, p.size, 0.16); else back(it); }
    function back(it, pop) {
      const [x, y, z] = home(it.i); if (pop) { g.add(it.m); it.m.visible = true; it.m.position.set(x, y + 3.2, z); it.m.rotation.set(0, 0, 0); it.m.scale.setScalar(SIZE * 1.1); lift(it); }
      const w = g.localToWorld(new THREE.Vector3(x, y, z)); group.worldToLocal(w); fly(it, 'back', w.x, w.y, w.z, g.rotation.y, SIZE, pop ? 0.3 : 0.5);
    }
    function finish(it) { // 直接到终点
      const s = it.state; lower(it); if (s === 'fly' || s === 'carry') { if (s === 'carry') { back(it); it.t = it.dur; return finish(it); } it.state = 'gone'; it.m.visible = false; g.attach(it.m); it.m.rotation.set(0, 0, 0); it.m.scale.setScalar(SIZE); it.m.position.set(...home(it.i)); onTake({ laser: it.laser, x: cur.b.x, z: cur.b.z, rot: it.r1, size: it.s1 }); }
      else { it.state = 'on'; g.add(it.m); it.m.rotation.set(0, 0, 0); it.m.scale.setScalar(SIZE); it.m.position.set(...home(it.i)); sound({ size: 0.14, up: false }); }
    }
    o.step = (dt) => {
      if (o.v || o.y) { o.v -= 46 * dt; o.y += o.v * dt; if (o.y <= 0) { o.y = 0; o.v = 0; } g.position.y = o.y; }
      const it = cur.it; if (!it) return; const m = it.m;
      if (it.state === 'carry') { const px = m.position.x, pz = m.position.z; m.position.lerp(cur.tgt, 1 - Math.exp(-dt * 18)); const vx = (m.position.x - px) / Math.max(dt, 1e-3), vz = (m.position.z - pz) / Math.max(dt, 1e-3), k = 1 - Math.exp(-dt * 9); m.rotation.z = lerp(m.rotation.z, clamp(-vx * 0.006, -0.5, 0.5), k); m.rotation.x = lerp(m.rotation.x, clamp(vz * 0.006, -0.5, 0.5), k); bend(lerp(cur.bend, 0.35, k)); return; }
      it.t += dt; const u = clamp(it.t / it.dur, 0, 1), e = ease(u), far = cur.a.distanceTo(cur.b), up = Math.min(5, far * 0.17) * Math.sin(PI * Math.pow(u, 0.8));
      m.position.lerpVectors(cur.a, cur.b, e); m.position.y += up; m.rotation.set(0.55 * Math.sin(PI * u) * Math.min(1, far / 12), lerp(it.r0, it.r1, e), 0.3 * Math.sin(PI * 2 * u) * Math.min(1, far / 12)); m.scale.setScalar(lerp(it.s0, it.s1, e)); bend(0.7 * Math.sin(PI * Math.min(1, u * 1.15)));
      if (u >= 1) finish(it);
    };
    o.its = its; Object.assign(o, { tap, grab, drag, drop, cur });
    o.spots = [[24.5, -4.7, -0.06], [7.9, 24.2, -0.05]]; o.low = true; o.wide = 4.4; o.deep = 7.4; o.slim = [-6, -0.06, 4.0, 7.4]; mover(o, (q, dx, dz) => { q.g.position.x = q.x + dx; q.g.position.z = q.z + dz; }, 5); list.push(o); return o;
  })();

  return {
    list, env, sheet,
    update(dt) { for (const o of list) o.step(dt); },
    busy: () => !!env.moving || !!sheet.cur.it || list.some((o) => o.y > 0),
    // 点到贴纸那一格的空角，算点到贴纸张
    hit: (it, uv) => it.id !== 'lz' || (it.m.visible && Math.hypot(uv.x - 0.5, uv.y - 0.5) < 0.47),
    canCarry: (it) => it?.id === 'lz' && it.state === 'on',
    // 点到贴纸张：看点的是不是揭空了的那一格
    slotAt(p) { const q = sheet.g.worldToLocal(p.clone()); let best = null, bd = PITCH * 0.5; for (const it of sheet.its) { const f = sheet.form, c = f ? 4 : 2, w = c * PITCH + PAD * 2, h = (f ? 2 : 4) * PITCH + PAD + HEAD, d = Math.max(Math.abs(q.x - (PAD + (it.i % c + 0.5) * PITCH - w / 2)), Math.abs(q.z - (HEAD + (Math.floor(it.i / c) + 0.5) * PITCH - h / 2))); if (d < bd) { bd = d; best = it; } } return best; },
    take(kinds) { for (const it of sheet.its) if (kinds.includes(it.laser) && it.state === 'on') { it.state = 'gone'; it.m.visible = false; } }, // 上次已经贴进书里的，打开时就是空的
  };
}
