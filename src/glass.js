// 界面上的液态玻璃：按钮条、提示、麦克风按钮。做法参考系统界面里的液态玻璃。
// 3D 画面画完以后，把这几块后面的画面复制下来，在原来的位置画一块玻璃：
// · 中间是磨砂：后面的画面模糊、提亮、颜色更饱和（和原来 CSS 的 blur + saturate + brightness 一样）；
// · 边缘一圈像透镜，把后面的画面往里弯，红、绿、蓝弯得不一样多，出现细细的彩色色散边；边上还映出玻璃外面的画面（倒影）；
// · 边上一条亮线朝着光，光的方向跟着鼠标（手机上跟着倾斜）走；按下去的地方鼓起来、亮一点。
// 玻璃的颜色、花纹、描边还是 CSS 画（index.html 里的 --g-* 变量），这里只负责「透过玻璃看到的后面」，用来代替 backdrop-filter。
// 省电：backdrop-filter 每次页面合成都要把后面重新模糊一遍；这里只在 3D 画面重画时算，书不动、界面不动就一次都不用算。
// 复制屏幕失败的浏览器（grab.bad）不加 wglass，CSS 的 backdrop-filter 照旧起作用
import * as THREE from 'three';

const VERT = `uniform vec4 uRect; uniform vec2 uRes;
void main(){ vec2 p = uRect.xy + position.xy * uRect.zw; gl_Position = vec4(p / uRes * 2. - 1., 0., 1.); }`;
const FRAG = `uniform sampler2D uScreen; uniform vec2 uRes; uniform vec4 uRect; uniform float uRad, uBlur, uOp, uBez; uniform vec3 uPress; uniform vec2 uLight, uPs;
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
vec3 tap(vec2 fc){ return texture2D(uScreen, clamp(fc / uRes, .5 / uRes, 1. - .5 / uRes)).rgb; }
// 磨砂：按金角螺旋取 12 个点，每个像素转一个随机角度，模糊的颗粒就变成细细的磨砂
vec3 frost(vec2 fc, float rad, float rot){
  vec3 s = vec3(0.); float w = 0.;
  for (int i = 0; i < 12; i++) { float f = (float(i) + .5) / 12., r = sqrt(f) * rad, a = float(i) * 2.39996 + rot, k = exp(-f * 2.2); s += tap(fc + vec2(cos(a), sin(a)) * r) * k; w += k; }
  return s / w;
}
void main(){
  vec2 hs = uRect.zw * .5, p = gl_FragCoord.xy - uRect.xy - hs;
  float rr = min(uRad, min(hs.x, hs.y)), d = box(p, hs, rr), aa = clamp(.5 - d, 0., 1.);
  if (aa <= 0.) discard;
  // 边缘那一圈（uBez 像素宽）：越靠外越斜，g 是朝外的方向
  vec2 ex = vec2(1., 0.);
  vec2 g = normalize(vec2(box(p + ex, hs, rr) - box(p - ex, hs, rr), box(p + ex.yx, hs, rr) - box(p - ex.yx, hs, rr)) + 1e-6);
  float e = clamp(-d / uBez, 0., 1.), sl = (1. - e) * (1. - e) * (1. - e);
  // 按下去的那个按钮鼓起来：按钮大小的一块胶囊，里面的画面放大一点、亮一点，和外框同心
  vec2 pp = gl_FragCoord.xy - uPress.xy; float pm = max(min(uPs.x, uPs.y), 1.), pr = uPress.z * (1. - smoothstep(-pm * .5, pm * .35, box(pp, uPs, pm)));
  vec2 off = -g * sl * uBez * 1.15 - pp * pr * .12;
  float rot = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.2832;
  vec3 c;
  if (sl > .03) { // 边缘：三种颜色各弯各的，出现色散边
    c = vec3(frost(gl_FragCoord.xy + off * .78, uBlur, rot).r, frost(gl_FragCoord.xy + off, uBlur, rot).g, frost(gl_FragCoord.xy + off * 1.22, uBlur, rot).b);
  } else c = frost(gl_FragCoord.xy + off, uBlur, rot);
  // 倒影：边缘那一圈映出玻璃外面紧挨着的画面（像一圈弯的镜子），越靠边映得越多
  vec3 rf = tap(gl_FragCoord.xy + g * (-d * 2. + 2.)); c = mix(c, rf, sl * .32);
  float l = dot(c, vec3(.2126, .7152, .0722)); c = max(mix(vec3(l), c, 1.45), 0.) * 1.05; // 更饱和、提亮（CSS 底色淡了，饱和度也跟着收一点）
  // 亮线：贴着边 1~2 像素，朝光那边最亮，对面弱一些；边缘内侧朝光那边也亮一点
  vec2 L = length(uLight) > 1e-4 ? normalize(uLight) : vec2(-.4472, .8944); float lit = dot(g, L), rim = smoothstep(2.2, .4, abs(d + 1.3));
  c += rim * (.08 + .5 * pow(max(lit, 0.), 2.) + .18 * pow(max(-lit, 0.), 3.)) + sl * .07 * max(lit, 0.) + pr * .07;
  gl_FragColor = vec4(min(c, 1.), aa * uOp);
}`;

export function buildGlass({ renderer, grab, tilt, ptr }) {
  const els = ['#bar', '#hint', '#mic'].map((q) => document.querySelector(q)).filter(Boolean);
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(0, 1, 1, 0, -1, 1);
  const geo = new THREE.PlaneGeometry(1, 1); geo.translate(0.5, 0.5, 0);
  const items = els.map((el) => {
    const U = { uScreen: grab.tex, uRes: grab.res, uRect: { value: new THREE.Vector4() }, uRad: { value: 10 }, uBlur: { value: 8 }, uOp: { value: 0 }, uBez: { value: 12 }, uPress: { value: new THREE.Vector3() }, uPs: { value: new THREE.Vector2(20, 20) }, uLight: { value: new THREE.Vector2(-0.45, 0.9) } };
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
    m.frustumCulled = false; m.visible = false; scene.add(m);
    const it = { el, m, U, down: false, press: 0, pv: 0, px: 0, py: 0, hw: 22, hh: 22 };
    // 按下：按在某个按钮上，就以这个按钮为中心、按它的大小鼓起来；不在按钮上就以手指为中心。松开后玻璃弹回去
    el.addEventListener('pointerdown', (e) => {
      it.down = true; const b = e.target.closest && e.target.closest('button');
      if (b && el.contains(b)) { const r = b.getBoundingClientRect(); it.px = r.left + r.width / 2; it.py = r.top + r.height / 2; it.hw = r.width / 2; it.hh = r.height / 2; }
      else { it.px = e.clientX; it.py = e.clientY; it.hw = it.hh = 22; }
    });
    const up = () => { it.down = false; }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
    return it;
  });
  let on = false, rect = [0, 0, 0, 0];
  const css = getComputedStyle(document.body);
  const opacityOf = (el) => { let o = 1; for (let n = el; n && n !== document.body; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden') return 0; o *= +s.opacity; } return o; };
  // 每帧：量出每块玻璃在屏幕上的位置、圆角、透明度，按压弹一弹，光的方向跟着鼠标或倾斜
  function update(dt, VW, VH) {
    if (!on) return;
    const k = renderer.getContext().drawingBufferWidth / Math.max(1, VW), blur = parseFloat(css.getPropertyValue('--g-blur')) || 6; // k：1 个 CSS 像素是几个画布像素
    for (const it of items) {
      const r = it.el.getBoundingClientRect(), op = r.width > 0 ? opacityOf(it.el) : 0;
      it.m.visible = op > 0.01; it.U.uOp.value = op; if (!it.m.visible) { it.down = false; it.press = 0; it.pv = 0; continue; }
      const sc = r.width / Math.max(1, it.el.offsetWidth), rad = (parseFloat(getComputedStyle(it.el).borderTopLeftRadius) || 0) * sc;
      it.U.uRect.value.set(r.left * k, (VH - r.bottom) * k, r.width * k, r.height * k);
      it.U.uRad.value = rad * k; it.U.uBlur.value = blur * 1.6 * k; it.U.uBez.value = Math.min(14, r.height * 0.42) * k;
      // 按压：弹簧，按住到 1，松开回 0 时稍微回弹
      it.pv += ((it.down ? 1 : 0) - it.press) * 260 * dt - it.pv * 18 * dt; it.press = Math.max(0, it.press + it.pv * dt);
      if (!it.down && it.press < 1e-3 && Math.abs(it.pv) < 1e-3) { it.press = 0; it.pv = 0; }
      it.U.uPress.value.set(it.px * k, (VH - it.py) * k, it.press); it.U.uPs.value.set(it.hw * k, it.hh * k);
      // 光：默认从左上来；鼠标在玻璃附近时，亮线转向鼠标那边；手机允许读方向后跟着倾斜转
      let lx = -0.45, ly = 0.9;
      if (tilt && tilt.on && tilt.base) { lx += (tilt.r - tilt.base[0]) * 2; ly -= (tilt.d - tilt.base[1]) * 2; }
      else if (ptr && ptr.x >= 0) { const cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = ptr.x - cx, dy = cy - ptr.y, dd = Math.hypot(dx, dy), w = Math.max(0, 1 - dd / 320); if (dd > 1) { lx = lx * (1 - w) + dx / dd * w; ly = ly * (1 - w) + dy / dd * w; } }
      const L = it.U.uLight.value, ll = Math.hypot(lx, ly); if (ll > 1e-4) L.set(lx / ll, ly / ll); else L.set(-0.4472, 0.8944);
    }
  }
  // 把几块玻璃后面的画面（连模糊和折射要用到的一圈）复制下来，再画玻璃
  function draw(copy) {
    if (!on) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const it of items) { if (!it.m.visible) continue; const R = it.U.uRect.value, pad = it.U.uBlur.value + it.U.uBez.value * 1.3 + 4; x0 = Math.min(x0, R.x - pad); y0 = Math.min(y0, R.y - pad); x1 = Math.max(x1, R.x + R.z + pad); y1 = Math.max(y1, R.y + R.w + pad); }
    if (x1 <= x0) return;
    rect = [x0, y0, x1, y1];
    if (!copy(x0, y0, x1, y1)) { setOn(false); return; }
    const ac = renderer.autoClear; renderer.autoClear = false; renderer.shadowMap.needsUpdate = false; renderer.render(scene, cam); renderer.autoClear = ac;
  }
  function setOn(v) { on = v; document.documentElement.classList.toggle('wglass', v); if (!v) for (const it of items) it.m.visible = false; }
  // 判断画面变没变时要看的数
  function sig(sp) { sp(on ? 1 : 0); if (!on) return; for (const it of items) { sp(it.m.visible ? 1 : 0); if (!it.m.visible) continue; const U = it.U; sp(U.uOp.value); const R = U.uRect.value; sp(R.x); sp(R.y); sp(R.z); sp(R.w); sp(U.uRad.value); sp(U.uBlur.value); sp(U.uPress.value.x); sp(U.uPress.value.y); sp(U.uPress.value.z); sp(U.uPs.value.x); sp(U.uPs.value.y); sp(U.uLight.value.x); sp(U.uLight.value.y); } }
  return { update, draw, sig, setOn, isOn: () => on, items, rect: () => rect };
}
