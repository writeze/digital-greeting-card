// 灯光台：整本书的光都在这里搭。
//   主光：左上方照下来，带影子。书附近是亮的，往外慢慢暗下去；还能带上窗格的影子
//   暗部：偏冷、很弱，亮处才显得亮
//   月光：从右后方斜着擦过来，只勾出书和东西的边
//   烛光：在 study.js 里，暖色，近处亮、远处暗
//   页灯：每页单独的一盏，照那一页的主角（屏幕的蓝光、发布会的追光、蛋糕上的烛光）
// 每页一行，翻页时从上一行慢慢变到下一行。
import * as THREE from 'three';
const lin = (hex, k) => { const c = new THREE.Color(hex); return [c.r * k, c.g * k, c.b * k]; };
// amb 暗部；key 主光；pool 往外暗下去多少（0–1）；bars 窗格影子多深（0–1）；moon 月光；wax 蜡烛；
// lamp 页灯：颜色、亮度、位置、照向哪、光圈多大；beam 光柱看得见多少；dust 浮尘
const LOOKS = [
  { sky: ['#9fb9ea', '#ffdfc8', '#eee6ee'], amb: ['#cfdcff', 1.75], key: ['#ffd2a8', 2.9], dir: [-40, 44, 18], pool: 0, bars: 0, moon: ['#ffd9c2', 0.9], wax: 0, lamp: ['#fff0d6', 1, [0, 40, 16], [0, 1, 1], 0.5], beam: 0, dust: 0.4 }, // 雪山日出
  { sky: ['#86b2ec', '#eef4ff', '#f3f5fb'], amb: ['#d6e6ff', 1.75], key: ['#fff3e0', 2.75], dir: [-40, 44, 18], pool: 0, bars: 0, moon: ['#ffffff', 0.6], wax: 0, lamp: ['#fff0d6', 1, [0, 40, 16], [0, 1, 1], 0.5], beam: 0, dust: 0.2 },
  { sky: ['#868fd0', '#ffbfa4', '#d3cee8'], amb: ['#c2cdf8', 1.95], key: ['#ffc9b4', 1.25], dir: [-36, 46, 16], pool: 0, bars: 0, moon: ['#ffc7a8', 1.0], wax: 0, lamp: ['#ffe2bc', 420, [8, 32, 18], [6, 1, 0], 0.55], beam: 0, dust: 0.3 },
  { sky: ['#7fb6ef', '#f4f8ff', '#a9c274'], amb: ['#e2efff', 1.70], key: ['#fff3da', 2.8], dir: [-38, 46, 20], pool: 0, bars: 0, moon: ['#ffffff', 0.5], wax: 0, lamp: ['#ffe9a8', 1, [0, 40, 16], [0, 1, 1], 0.5], beam: 0, dust: 0.3 },
  { sky: ['#b9c9e2', '#f2f5fb', '#eef1f8'], amb: ['#e6eefb', 2.3], key: ['#fbfcff', 1.6], dir: [-34, 48, 20], pool: 0, bars: 0, moon: ['#e6f0ff', 0.6], wax: 0, lamp: ['#ffffff', 1, [0, 40, 16], [0, 1, 1], 0.5], beam: 0, dust: 1.7 },
  { sky: ['#8fbcec', '#f6f6ff', '#a9c274'], amb: ['#e2ebf8', 1.75], key: ['#fff2da', 2.6], dir: [-38, 46, 20], pool: 0, bars: 0, moon: ['#ffffff', 0.6], wax: 0, lamp: ['#fff6e8', 500, [5, 40, 20], [3.4, 2, -1], 0.42], beam: 0, dust: 0.3 },
  { sky: ['#b0c3e4', '#ffe2ba', '#c6bd86'], amb: ['#e6e0ee', 1.62], key: ['#ffdcb4', 2.45], dir: [-42, 40, 16], pool: 0, bars: 0, moon: ['#ffd0a4', 1.2], wax: 0, lamp: ['#ffc98a', 300, [8.5, 17, 19], [9.2, 3, -1], 0.8], beam: 0, dust: 1.1 },
  { sky: ['#9cbcec', '#ffeef2', '#b2c584'], amb: ['#eceaf6', 1.8], key: ['#fff0e2', 2.55], dir: [-38, 46, 20], pool: 0, bars: 0, moon: ['#ffe0e4', 0.8], wax: 0, lamp: ['#ffdbe0', 1, [0, 40, 16], [0, 1, 1], 0.5], beam: 0, dust: 0.6 },
  { sky: ['#a3b4e4', '#ffd3b4', '#e6dce8'], amb: ['#d2d6f8', 1.7], key: ['#ffcaa2', 2.7], dir: [-40, 44, 18], pool: 0, bars: 0, moon: ['#ffcfb0', 1.1], wax: 0, lamp: ['#ffe6c0', 1, [0, 40, 16], [0, 1, 1], 0.5], beam: 0, dust: 0.5 },
];
const flat = (L) => [...lin(...L.amb), ...lin(...L.key), L.pool, L.bars, ...lin(...L.moon), L.wax, ...lin(L.lamp[0], L.lamp[1]), ...L.lamp[2], ...L.lamp[3], L.lamp[4], L.beam, L.dust, ...L.dir, ...lin(L.sky[2], 1)];

// 主光的形状写进着色器：shadowIntensity 是现成的、每盏灯一份的数，把「暗多少、窗格多深」折进去（1 + 窗格×100 的整数 + 暗多少的小数）
function patch(R) {
  const S = THREE.ShaderChunk, a = 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity,', k = S.lights_fragment_begin.indexOf(a);
  if (k < 0 || S.lights_fragment_begin.includes('keyShape')) return;
  S.lights_fragment_begin = S.lights_fragment_begin.replace(a, 'directLight.color *= keyShape( vDirectionalShadowCoord[ i ].xyz / vDirectionalShadowCoord[ i ].w, directionalLightShadow.shadowIntensity );\n\t\t' + a.replace('directionalLightShadow.shadowIntensity', 'min( 1.0, directionalLightShadow.shadowIntensity )'));
  S.lights_pars_begin += `
#ifndef KEY_SHAPE
#define KEY_SHAPE
float keyShape( vec3 sc, float code ) {
	float v = max( 0.0, code - 1.0 ), bars = floor( v ) / 100.0, pool = fract( v );
	vec2 p = ( sc.xy - 0.5 ) * ${(R * 2).toFixed(1)};
	float fall = 1.0 - smoothstep( 15.0, 46.0, length( p * vec2( 0.86, 1.0 ) ) ), k = mix( 1.0, 0.15 + 0.85 * fall, pool );
	vec2 q = abs( fract( ( p + vec2( 6.5, 8.0 ) ) / vec2( 13.0, 16.0 ) ) - 0.5 ) * vec2( 13.0, 16.0 );
	float b = max( smoothstep( 5.1, 6.2, q.x ), smoothstep( 6.6, 7.7, q.y ) );
	return k * ( 1.0 - bars * b );
}
#endif
`;
}

// 一页一张小小的天空图（256×128），只给皮面、铜角这些会反光的材料用；画一次就留着
function skies(renderer, scene) {
  const pm = new THREE.PMREMGenerator(renderer), made = {}; let now = -1;
  const go = (n, only) => {
    if (!only) { if (n === now) return; now = n; } const L = LOOKS[n] || LOOKS[0], key = L.sky.join() + L.dir.join();
    if (!made[key]) {
      const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'), v = g.createLinearGradient(0, 0, 0, 128); v.addColorStop(0, L.sky[0]); v.addColorStop(0.44, L.sky[1]); v.addColorStop(0.5, L.sky[1]); v.addColorStop(0.53, L.sky[2]); v.addColorStop(1, L.sky[2]); g.fillStyle = v; g.fillRect(0, 0, 256, 128);
      const [x, y, z] = L.dir, l = Math.hypot(x, y, z), u = (Math.atan2(z, x) / (Math.PI * 2) + 0.5) * 256, w = (0.5 - Math.asin(y / l) / Math.PI) * 128; // 太阳那一片最亮，往四周散开
      for (const o of [-256, 0, 256]) for (const [r, a] of [[64, 0.5], [26, 0.9], [9, 1]]) { const q = g.createRadialGradient(u + o, w, 0, u + o, w, r); q.addColorStop(0, `rgba(255,250,238,${a})`); q.addColorStop(1, 'rgba(255,250,238,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 128); }
      for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(40,58,80,${0.10 + 0.05 * (i % 3)})`; g.beginPath(); g.ellipse(i * 31 + 9, 63, 17, 5 + (i * 7) % 5, 0, 0, 7); g.fill(); } // 远处的树和山：反光里要有深浅，金属才像金属
      const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; made[key] = pm.fromEquirectangular(t).texture; t.dispose();
    }
    if (!only) scene.environment = made[key];
  };
  // 每页的天光在空闲时一张张先算好，翻页那一刻不用现算
  let i = 0; const idle = window.requestIdleCallback || ((q) => setTimeout(q, 80)), next = () => { if (i < LOOKS.length) { go(i++, true); idle(next, { timeout: 1500 }); } }; setTimeout(() => idle(next), 1500);
  return go;
}
export function buildRig({ scene, hemi, sun, fill, desk, touch, renderer }) {
  const sky = skies(renderer, scene); sky(0);
  patch(sun.shadow.camera.right); fill.position.set(36, 17, -27);
  const spot = new THREE.SpotLight(0xffffff, 1, 0, 0.5, 1, 2); scene.add(spot, spot.target);
  // 光柱：一个淡淡的锥，越往下越淡，边缘化开
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 1, 1, 40, 1, true).translate(0, -0.5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uC: { value: new THREE.Color() } },
    vertexShader: 'varying vec3 vN, vV; varying float vH; void main() { vec4 m = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-m.xyz); vH = -position.y; gl_Position = projectionMatrix * m; }',
    fragmentShader: 'varying vec3 vN, vV; varying float vH; uniform vec3 uC; void main() { float e = pow(abs(dot(normalize(vN), normalize(vV))), 2.2); gl_FragColor = vec4(uC * e * smoothstep(1.0, 0.55, vH) * (0.35 + 0.65 * vH), 1.0); }' })); beam.renderOrder = 4; beam.frustumCulled = false; scene.add(beam);
  // 浮尘
  const N = touch ? 70 : 150, seed = Array.from({ length: N }, (_, i) => { const r = (k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; return [(r(1) - 0.5) * 58, 3 + r(2) * 20, (r(3) - 0.5) * 40, r(4) * 6.28, 0.5 + r(5)]; });
  const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), v = g.createRadialGradient(16, 16, 0, 16, 16, 16); v.addColorStop(0, 'rgba(255,255,255,1)'); v.addColorStop(0.4, 'rgba(255,255,255,.35)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 32, 32);
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3)); const dm = new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), color: '#fffaf0', size: 0.42, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.NormalBlending }), dust = new THREE.Points(dg, dm); dust.frustumCulled = false; scene.add(dust);
  const drift = (t, snow) => { const p = dg.attributes.position; seed.forEach(([x, y, z, f, s], i) => p.setXYZ(i, x + Math.sin(t * 0.16 * s + f) * 2.6, snow ? 2 + (((y * 1.15 - t * 2.6 * s) % 24) + 24) % 24 : y + Math.sin(t * 0.11 * s + f * 2) * 1.8, z + Math.cos(t * 0.13 * s + f) * 2.0)); p.needsUpdate = true; }; drift(0);
  const rows = LOOKS.map(flat), cur = rows[0].slice(); let to = rows[0], step = -1, wish = 1, done = false;
  const setC = (o, i) => { const m = Math.max(cur[i], cur[i + 1], cur[i + 2], 1e-4); o.color.setRGB(cur[i] / m, cur[i + 1] / m, cur[i + 2] / m); o.intensity = m; };
  function apply() {
    setC(hemi, 0); hemi.groundColor.setRGB(cur[27] * 0.96, cur[28] * 0.96, cur[29] * 0.96); setC(sun, 3); sun.position.set(cur[24], cur[25], cur[26]); sun.shadow.intensity = 1 + Math.round(cur[7] * 100) + Math.min(0.998, cur[6]); setC(fill, 8); setC(spot, 12); spot.intensity *= 0.25 + 0.75 * wish;
    spot.position.set(cur[15], cur[16], cur[17]); spot.target.position.set(cur[18], cur[19], cur[20]); spot.angle = cur[21];
    const d = spot.position.distanceTo(spot.target.position); beam.visible = cur[22] > 0.01; beam.position.copy(spot.position); beam.scale.set(Math.tan(cur[21]) * d * 0.72, d, Math.tan(cur[21]) * d * 0.72); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), spot.target.position.clone().sub(spot.position).normalize()); beam.material.uniforms.uC.value.copy(spot.color).multiplyScalar(cur[22] * 0.34);
    dm.opacity = Math.min(1, 0.5 * cur[23]); dm.size = cur[23] > 1.2 ? 0.75 : 0.42;
  }
  return {
    snap(n) { sky(n); desk.vista?.snap(n); to = rows[n] || rows[0]; cur.splice(0, cur.length, ...to); done = false; apply(); },
    // on：有人在看、在动；放着不动时浮尘和火苗都停下，不一直重画。lit：蛋糕上还亮着几成蜡烛
    update(dt, t, n, on, lit = 1, off = 0) {
      const next = rows[n] || rows[0]; if (next !== to) { to = next; done = false; sky(n); } const w = n === 6 ? lit : 1; if (Math.abs(w - wish) > 0.004) { wish += (w - wish) * (1 - Math.exp(-dt * 2.4)); done = false; }
      if (!done) { const k = 1 - Math.exp(-dt * 2.8); let e = 0; for (let i = 0; i < cur.length; i++) { const d = to[i] - cur[i]; cur[i] += d * k; e = Math.max(e, Math.abs(d) / (1 + Math.abs(to[i]))); } if (e < 1e-3 && Math.abs(w - wish) < 0.004) { cur.splice(0, cur.length, ...to); done = true; } apply(); }
      desk.vista?.update(dt, n, off); const s = on ? Math.floor(t * 12) : step; if (s !== step) { step = s; drift(t, n === 4); }
    },
  };
}
