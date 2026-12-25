// 界面上的液态玻璃：按钮条、提示、麦克风按钮、Clawd 菜单。照着苹果系统底栏那种「透明玻璃」做：
// · 中间几乎全透：后面的画面只柔一点、亮一点，看得清后面是什么，玻璃自己的颜色很淡（--g-veil）；
// · 边缘一圈是厚玻璃的弧面：越靠边，后面的画面被往里弯得越厉害，红、绿、蓝弯得不一样多，出现细细的彩边；
// · 高光是贴着边的一条细线，朝光的那一角最亮，对角也亮一点；光的方向跟着鼠标（手机上跟着倾斜）走；
// · 悬停：按钮下面凹进去一道浅槽，换按钮时滑过去；点亮的按钮（打开了菜单的 Clawd）槽更深，带颜色；
// · 按下：另一块玻璃胶囊叠在按钮条上面，上下略超出按钮条，按钮条自己的轮廓不变（iOS 标签栏按住时那样）；
//   按住拖，胶囊跟着手指走，走得快会拉长，拉过两头会被挡住压扁；拖到别的按钮上松手就是点了那个按钮；
//   松手胶囊缩回槽里，回弹一下。单独的麦克风按钮按下时是整个鼓大一点。
// 玻璃的形状、颜色、阴影、高光都在这里画（CSS 只留图标和文字），所以胶囊能叠到按钮条外面。
// 省电：只在 3D 画面重画时算；液滴在动的时候 busy() 为真，让画面保持 60 帧。
// 复制屏幕失败的浏览器（grab.bad）不加 wglass，CSS 的 backdrop-filter 照旧起作用
import * as THREE from 'three';

const VERT = `uniform vec4 uQuad;
void main(){ vec2 p = uQuad.xy + position.xy * uQuad.zw; gl_Position = vec4(p, 0., 1.); }`;
// 坐标都是画布像素，左下角为原点。uBox：玻璃的中心和半宽半高；uDrop：液滴；uK：1 个 CSS 像素是几个画布像素
const FRAG = `uniform sampler2D uScreen; uniform vec2 uRes, uLight; uniform vec4 uBox, uDrop, uGroove, uVeil, uEdge, uDropTint; uniform float uRad, uK, uBlur, uBez, uOp, uL, uG, uGR, uMerge, uPanel, uSilk, uMist; uniform sampler2D uSoft; uniform vec4 uSR; uniform vec2 uSZ;
// 丝滑的磨砂：从逐级缩小的小图里取 18 个点，没有颗粒，动起来也不闪
vec3 silk(vec2 fc, float rad){ vec3 s = vec3(0.); float w = 0., lod = log2(max(1., rad * .36)); for (int i = 0; i < 18; i++) { float f = (float(i) + .5) / 18., r = sqrt(f) * rad, a = float(i) * 2.39996, k = exp(-f * 1.6); vec2 p = clamp(fc + vec2(cos(a), sin(a)) * r - uSR.xy, vec2(3.), uSZ - 3.) / uSR.zw; s += textureLod(uSoft, p, lod).rgb * k; w += k; } return s / w; }
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float smin(float a, float b, float k){ float h = clamp(.5 + .5 * (b - a) / k, 0., 1.); return mix(b, a, h) - k * h * (1. - h); }
float dB(vec2 p){ return box(p - uBox.xy, uBox.zw, min(uRad, min(uBox.z, uBox.w))); }
float dD(vec2 p){ return box(p - uDrop.xy, uDrop.zw, min(uDrop.z, uDrop.w)); }
float dG(vec2 p){ return box(p - uGroove.xy, uGroove.zw, min(uGR, min(uGroove.z, uGroove.w))); }
// 玻璃的形状。按钮条的外形固定不变，液滴只在里面变形；单独的按钮（麦克风）按下时整个变大一点，液滴和它融在一起
float sh(vec2 p){ float a = dB(p); return uL > .001 && uMerge > .5 ? smin(a, dD(p), (3. + 6. * min(uL, 1.)) * uK) : a; }
vec3 tap(vec2 fc){ return texture2D(uScreen, clamp(fc / uRes, .5 / uRes, 1. - .5 / uRes)).rgb; }
// 柔化：按金角螺旋取 12 个点，每个像素转一个随机角度，半径很小，只是把后面的画面柔一点
vec3 soft(vec2 fc, float rad, float rot){
  vec3 s = vec3(0.); float w = 0.;
  for (int i = 0; i < 12; i++) { float f = (float(i) + .5) / 12., r = sqrt(f) * rad, a = float(i) * 2.39996 + rot, k = exp(-f * 2.2); s += tap(fc + vec2(cos(a), sin(a)) * r) * k; w += k; }
  return s / w;
}
// 清透玻璃用的取样：只取很小一圈，去掉毛刺，不做磨砂
vec3 clr(vec2 fc, float rad){ vec3 s = tap(fc) * 1.4; float w = 1.4; for (int i = 0; i < 8; i++) { float a = float(i) * 2.39996, r = sqrt((float(i) + 1.) / 8.) * rad; s += tap(fc + vec2(cos(a), sin(a)) * r); w += 1.; } return s / w; }
// 凸起的玻璃边把后面的画面弯进来多少：x 是离边的距离（0 最外面，1 弧面结束）。按弧面的坡度和玻璃的折射率 1.5 算，只有最外面一圈弯得厉害
float bend(float x){ float q = 1. - clamp(x, .015, 1.), q4 = q * q * q * q, sl = q * q * q / pow(1. - q4, .75), a = atan(sl); return tan(a - asin(sin(a) / 1.5)) * (.62 + .38 * pow(1. - q4, .25)); }
// 大范围取样：返回模糊后的颜色，a 是这一片有多「花」（亮度的方差）。后面是字、彩纸这种花的东西就多磨砂一点，平的木纹照样全透
vec4 busy(vec2 fc, float rad, float rot){
  vec3 s = vec3(0.); float q = 0., w = 0.;
  for (int i = 0; i < 16; i++) { float f = (float(i) + .5) / 16., r = sqrt(f) * rad, a = float(i) * 2.39996 + rot; vec3 t = tap(fc + vec2(cos(a), sin(a)) * r); float l = dot(t, vec3(.2126, .7152, .0722)); s += t; q += l * l; w += l; }
  s /= 16.; w /= 16.; return vec4(s, max(q / 16. - w * w, 0.));
}
void main(){
  vec2 fc = gl_FragCoord.xy, e1 = vec2(1., 0.);
  // 两种按下的样子：单独的按钮（麦克风）整个鼓大一点（uMerge = 1）；按钮条里是另一块玻璃胶囊叠在上面，
  // 上下略超出按钮条，按钮条自己的轮廓不变（iOS 标签栏按住时那样）
  float Lw = min(uL, 1.), dBar = sh(fc), dd = 1e4;
  bool lens = uL > .001 && uMerge < .5;
  if (lens) dd = dD(fc);
  float d = min(dBar, dd);
  // 影子：很淡，往下偏一点，贴着边再深一点；胶囊超出按钮条的那一截也有
  vec2 fs = fc + vec2(0., 4. * uK);
  float shA = (.13 + .03 * uSilk) * (1. - smoothstep(-4. * uK, 18. * uK, lens ? min(sh(fs), dD(fs)) : sh(fs))) + .05 * (1. - smoothstep(0., 2. * uK, d));
  float aa = clamp(.5 - d, 0., 1.);
  if (aa <= 0.) { if (shA < .002) discard; gl_FragColor = vec4(0., 0., 0., shA * uOp); return; }
  // 这一点上面是哪块玻璃：胶囊盖住的地方算胶囊，别的算按钮条
  bool top = lens && dd < .5 * uK;
  float ds = top ? dd : dBar;
  // g：朝外的方向；e：边缘弧面上的位置，0 是平的中间，1 是最外面的边。胶囊更厚，弧面更宽，随按下的程度出现
  vec2 g = top ? normalize(vec2(dD(fc + e1) - dD(fc - e1), dD(fc + e1.yx) - dD(fc - e1.yx)) + 1e-6)
               : normalize(vec2(sh(fc + e1) - sh(fc - e1), sh(fc + e1.yx) - sh(fc - e1.yx)) + 1e-6);
  float bz0 = top ? max(.5 * uK, min(uDrop.z, uDrop.w) * .5 * Lw) : uBez;
  float s = max(-ds, 0.), e = 1. - clamp(s / bz0, 0., 1.), e2 = e * e;
  // 折射：边上的画面往里弯，越靠边越厉害（弧面越陡）；胶囊中间再放大一点
  vec2 off = -g * bz0 * mix(.95 * e2 * e + .22 * e2, 1.15 * e2 * e2 + .25 * e2, uSilk) * (1. - .55 * uPanel); // 菜单弯得轻一点，不然边角会把后面的丝带拉成一块色斑
  if (top) off += -(fc - uDrop.xy) * .12 * Lw;
  // 麦克风：液滴和按钮融在一起，里面放大，边上也有一圈弯
  float wD = 0.; vec2 gD = vec2(0., 1.); float ddm = 1e4;
  if (uL > .001 && uMerge > .5) {
    ddm = dD(fc); gD = normalize(vec2(dD(fc + e1) - dD(fc - e1), dD(fc + e1.yx) - dD(fc - e1.yx)) + 1e-6);
    float bd = min(uDrop.z, uDrop.w) * .6, ed = 1. - clamp(-ddm / bd, 0., 1.);
    wD = smoothstep(1.5 * uK, -3. * uK, ddm) * Lw;
    off += -(fc - uDrop.xy) * .2 * wD - gD * bd * .36 * ed * ed * ed * wD;
  }
  vec3 c;
  if (uSilk > .5 && uPanel < .5) { // 风景版：清透的液态玻璃。中间看得清后面的画面，边上一圈按真玻璃的弧面折射，红绿蓝分得开一点
    float x = s / bz0, bd = bend(x) * bz0 * 1.25, sp = .1 * smoothstep(0., .8, e); vec2 o2 = -g * bd;
    if (top) o2 -= (fc - uDrop.xy) * .12 * Lw;
    if (wD > 0.) o2 -= (fc - uDrop.xy) * .2 * wD;
    float rb = mix(.7, 3.2, uMist) * uK;
    c = clr(fc + o2, rb); if (sp > .012) { c.r = clr(fc + o2 * (1. - sp), rb).r; c.b = clr(fc + o2 * (1. + sp), rb).b; }
    // 玻璃自己的颜色很淡（--g-veil）：草地上略深，配白图标；雪地上略冷，配深色图标。后面有白花时把最亮的地方压一点，白图标才看得清
    float lc = dot(c, vec3(.2126, .7152, .0722)), dk = 1. - smoothstep(.15, .5, dot(uVeil.rgb, vec3(.2126, .7152, .0722)));
    c *= 1. - dk * .28 * smoothstep(.5, .95, lc); c = mix(c, uVeil.rgb, uVeil.a) * (1. + .05 * smoothstep(.8, .3, lc));
  } else {
    float rot = fract(sin(dot(fc, vec2(12.9898, 78.233))) * 43758.5453) * 6.2832, bl = uBlur * (1. + .7 * e2);
    if (e2 > .02 || wD > .02 || top) { float sp = top ? .14 : .1; c = vec3(soft(fc + off * (1. - sp), bl, rot).r, soft(fc + off, bl, rot).g, soft(fc + off * (1. + sp), bl, rot).b); } // 边上三种颜色各弯各的，胶囊边上彩边更明显
    else c = soft(fc + off, bl, rot);
    // 只在图标那一带磨砂，边上一圈照样透明、照样折射。旋转角用交错梯度噪声，颗粒比纯随机细，看着不脏
    float ign = fract(52.9829189 * fract(dot(fc, vec2(.06711056, .00583715)))) * 6.2832;
    vec4 bzv = busy(fc + off, 7. * uK + uBlur * 2., ign); float fz = (1. - uSilk) * .55 * smoothstep(.025, .08, bzv.a) * smoothstep(.9, .35, e); // 只有字这种黑白分明的才柔一半，彩纸、木纹照样清楚
    if (fz > .01) { vec4 b2 = busy(fc + off, 7. * uK + uBlur * 2., ign + 1.9635), b3 = busy(fc + off, 5. * uK + uBlur * 2., ign + 3.927); bzv.rgb = (bzv.rgb + b2.rgb + b3.rgb) / 3.; } // 花的地方多取两轮，颗粒更细
    if (uPanel > .5) { // 菜单这种大块的：中间磨砂，字才看得清；边上一圈照样透明、照样折射
      vec3 p = busy(fc + off, 15. * uK, ign).rgb + busy(fc + off, 15. * uK, ign + 2.1).rgb + busy(fc + off, 9. * uK, ign + 4.2).rgb;
      bzv.rgb = p / 3.; bzv.rgb = mix(vec3(dot(bzv.rgb, vec3(.2126, .7152, .0722))), bzv.rgb, .72); fz = 1. - .3 * smoothstep(.75, 1., e); // 只有最外面一两个像素看得到折射
    }
    c = mix(c, bzv.rgb, fz);
    // 最外面一圈还映出一点玻璃外面的画面，像弯的镜子
    c = mix(c, tap(fc + g * (s * 2. + 2. * uK)), .14 * e2 * e * (1. - uSilk));
  }
  float l = dot(c, vec3(.2126, .7152, .0722)), cg = uSilk * (1. - uPanel); c = mix(vec3(l), c, 1.12) * mix(1.03, 1., cg) + mix(.012, 0., cg);
  // 玻璃的颜色是「染」上去的：保留后面画面的明暗，只换成玻璃的颜色，深色玻璃盖在木纹上不会发灰发紫
  float lv = dot(c, vec3(.2126, .7152, .0722)); c = mix(c, uVeil.rgb * mix(.45 + 1.1 * lv, 1., .75 * uPanel), uVeil.a * (1. - uSilk * (1. - uPanel)) * (1. - .2 * uPanel * e2 * e));
  // 胶囊：点亮的按钮（Clawd）带它自己的颜色；按钮条上紧挨着胶囊的地方暗一点，像胶囊浮在上面
  if (top) c = mix(c, uDropTint.rgb, uDropTint.a * Lw);
  else if (lens) c *= 1. - .1 * Lw * (1. - smoothstep(0., 6. * uK, dd));
  // 高光：贴边一条细线（1 个 CSS 像素左右）。只有朝光的一段和正对面一小段亮，其余几乎看不见，不是一整圈发亮的描边。
  // 深色的边（漫画页的黑描边）是画出来的线，不看光，一整圈都在。胶囊的边再加一圈很淡的亮线，叠在按钮条上也分得出来
  vec2 L = length(uLight) > 1e-4 ? normalize(uLight) : vec2(-.4472, .8944);
  float lit = dot(g, L), rim = smoothstep(mix(1.05, .8, uSilk) * uK, 0., abs(ds + mix(.55, .45, uSilk) * uK)) * (top ? Lw : 1.), dir = pow(max(lit, 0.), 2.) + .5 * pow(max(-lit, 0.), 3.);
  float el = dot(uEdge.rgb, vec3(.2126, .7152, .0722)), ew = mix(1., .1 + .5 * dir, el);
  if (uSilk > .5 && uPanel < .5) { // 清透玻璃的边：一圈细亮线，朝光和背光两头最亮；亮线里面贴着一道淡淡的暗，玻璃才有厚度，在雪地上也看得出边
    float w1 = smoothstep(.85 * uK, 0., abs(ds + .5 * uK)), in1 = exp(-max(s - 1. * uK, 0.) / (2.6 * uK)), hi = pow(max(lit, 0.), 1.6), lo = pow(max(-lit, 0.), 2.2), tl = top ? Lw : 1.;
    c *= 1. - tl * in1 * (.05 + .13 * lo + .05 * (1. - abs(lit)));
    c += tl * in1 * .10 * hi + tl * e2 * .035 * hi;
    c = mix(c, vec3(1.), tl * w1 * (.30 + .62 * hi + .42 * lo));
    rim = 0.;
  }
  c = mix(c, uEdge.rgb, rim * uEdge.a * ew * (.28 + .62 * (1. - el)));
  c += rim * ((top ? .12 : 0.) + .7 * pow(max(lit, 0.), 4.) + .3 * pow(max(-lit, 0.), 5.)) + e2 * e * .05 * max(lit, 0.) * (top ? Lw : 1.);
  if (wD > 0.) { // 麦克风的液滴：自己的边
    float rimD = smoothstep(1.05 * uK, 0., abs(ddm + .55 * uK)) * smoothstep(-.4 * uK, -2.5 * uK, dBar) * Lw, litD = dot(gD, L);
    c = mix(c, uDropTint.rgb, uDropTint.a * wD);
    c += rimD * (.02 + .5 * pow(max(litD, 0.), 3.) + .2 * pow(max(-litD, 0.), 4.)) + wD * .02;
  }
  if (uG > .001 && !top) { // 槽：点亮、悬停的按钮下面，按钮条里凹进去一条胶囊。不鼓出按钮条，也不扭曲后面的画面；按住时被上面的胶囊盖住
    float dg = dG(fc), inG = smoothstep(.7 * uK, -.7 * uK, dg) * uG, band = exp(-max(-dg, 0.) / (2.4 * uK)) * inG;
    vec2 gG = normalize(vec2(dG(fc + e1) - dG(fc - e1), dG(fc + e1.yx) - dG(fc - e1.yx)) + 1e-6); float litG = dot(gG, L);
    c = mix(c * (1. - .05 * inG), uDropTint.rgb, uDropTint.a * inG);
    c += band * (.2 * pow(max(-litG, 0.), 1.5) - .13 * pow(max(litG, 0.), 1.5)); // 凹进去：朝光那边的槽壁暗，对面的亮
    c += smoothstep(.9 * uK, 0., abs(dg + .45 * uK)) * uG * (.01 + .22 * pow(max(-litG, 0.), 3.));
  }
  float a = aa + shA * (1. - aa);
  gl_FragColor = vec4(min(c, 1.) * aa / max(a, 1e-4), a * uOp);
}`;

// 读 CSS 里的颜色（rgba(…) 或 #rrggbb），读不出来用 fb
const colorCache = new Map();
function parseColor(str, fb) {
  str = (str || '').trim(); if (!str) return fb;
  if (colorCache.has(str)) return colorCache.get(str);
  let v = fb; const m = str.match(/rgba?\(([^)]+)\)/);
  if (m) { const n = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat); v = [n[0] / 255, n[1] / 255, n[2] / 255, n.length > 3 ? n[3] : 1]; }
  else if (/^#[0-9a-f]{6}$/i.test(str)) v = [1, 3, 5].map((i) => parseInt(str.slice(i, i + 2), 16) / 255).concat(1);
  colorCache.set(str, v); return v;
}
// 弹簧：w 越大越快，z 越小越弹（1 是刚好不回弹）
function spring(o, k, target, w, z, dt) { const v = k + 'v'; o[v] += (w * w * (target - o[k]) - 2 * z * w * o[v]) * dt; o[k] += o[v] * dt; }
const HOVER = 0.5; // 槽的深浅：鼠标停在按钮上 0.5，点亮的按钮（.sel）1。液滴只在按下时出现

export function buildGlass({ renderer, grab, tilt, ptr }) {
  const els = ['#bar', '#hint', '#mic', '#clawdMenu'].concat(grab.silk ? ['#rot'] : []).map((q) => document.querySelector(q)).filter(Boolean);
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(0, 1, 1, 0, -1, 1);
  const geo = new THREE.PlaneGeometry(1, 1); geo.translate(0.5, 0.5, 0);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const items = els.map((el) => {
    const U = { uSoft: grab.soft, uSR: grab.sr, uSZ: grab.sz, uSilk: { value: grab.silk ? 1 : 0 }, uMist: { value: el.id === 'bar' ? 0 : 1 }, uScreen: grab.tex, uRes: grab.res, uQuad: { value: new THREE.Vector4() }, uBox: { value: new THREE.Vector4() }, uDrop: { value: new THREE.Vector4() }, uGroove: { value: new THREE.Vector4() }, uG: { value: 0 }, uGR: { value: 10 }, uPanel: { value: el.id === 'clawdMenu' ? 1 : 0 }, uMerge: { value: el.tagName === 'BUTTON' ? 1 : 0 }, uRad: { value: 10 }, uK: { value: 1 }, uBlur: { value: 1 }, uOp: { value: 0 }, uBez: { value: 12 }, uL: { value: 0 },
      uVeil: { value: new THREE.Vector4(1, 1, 1, 0.08) }, uEdge: { value: new THREE.Vector4(1, 1, 1, 0.6) }, uDropTint: { value: new THREE.Vector4(1, 1, 1, 0) }, uLight: { value: new THREE.Vector2(-0.45, 0.9) } };
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
    m.frustumCulled = false; m.visible = false; scene.add(m);
    // 液滴的状态（CSS 像素）：x、y 位置，w、h 大小，L 大小档（0 没有，HOVER 悬停，1 按下），各自带速度
    const lens = { x: 0, y: 0, xv: 0, yv: 0, w: 44, h: 44, wv: 0, hv: 0, L: 0, Lv: 0, G: 0, Gv: 0, tx: 0, ty: 0, tw: 44, th: 44, tL: 0, tG: 0 };
    const it = { el, m, U, lens, seps: el.querySelectorAll('.sep'), solo: el.tagName === 'BUTTON', down: false, pid: -1, downBtn: null, hoverBtn: null, lit: null, veil: [1, 1, 1, 0.08], edge: [1, 1, 1, 0.6], dtint: [1, 1, 1, 0], col: false, aimBtn: null, selBtn: null };
    if (el.id === 'clawdMenu' || el.id === 'rot') return it; // 菜单和转屏提示只是一块玻璃，里面的按钮不出液滴
    el.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !it.down) hover(it, btnAt(it, e.clientX, e.clientY)); });
    el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !it.down) hover(it, null); });
    el.addEventListener('pointerdown', (e) => {
      if (it.down) return; it.down = true; it.pid = e.pointerId; it.moved = 0;
      const b = btnAt(it, e.clientX, e.clientY); it.downBtn = b;
      aim(it, b, e.clientX, e.clientY, lens.L < 0.08 && lens.G < 0.08); it.bw = lens.tw; it.bh = lens.th; lens.tL = 1; lens.tG = 0; light(it, b); // 按下：一块玻璃胶囊叠到按钮上面，槽让给它
    });
    return it;
  });
  // 按钮条里手指下面是哪个按钮（不在按钮上返回 null）；麦克风按钮自己就是按钮
  function btnAt(it, x, y) {
    if (it.solo) return it.el;
    const n = document.elementFromPoint(x, y), b = n && n.closest && n.closest('button');
    return b && it.el.contains(b) ? b : null;
  }
  // 液滴对准一个按钮（没有按钮就对准手指，大小按一个普通按钮算）；jump：直接出现在那里，不滑过去
  function aim(it, b, x, y, jump) {
    const ln = it.lens;
    it.aimBtn = b;
    if (b) { const r = b.getBoundingClientRect(); ln.tx = r.left + r.width / 2; ln.ty = r.top + r.height / 2; ln.tw = r.width; ln.th = r.height; }
    else { const r = it.el.getBoundingClientRect(); ln.tw = 46; ln.th = Math.min(44, r.height - 6); ln.tx = Math.min(r.right - ln.tw / 2 - 3, Math.max(r.left + ln.tw / 2 + 3, x)); ln.ty = r.top + r.height / 2; }
    if (jump) { ln.x = ln.tx; ln.y = ln.ty; ln.w = ln.tw; ln.h = ln.th; ln.xv = ln.yv = ln.wv = ln.hv = 0; }
  }
  function hover(it, b) {
    if (it.solo) b = null; // 麦克风按钮小，悬停不出液滴
    if (b === it.hoverBtn) return; it.hoverBtn = b;
    if (b) { aim(it, b, 0, 0, it.lens.L < 0.04 && it.lens.G < 0.04); it.lens.tL = 0; it.lens.tG = b === it.selBtn ? 1 : HOVER; } else rest(it);
  }
  // 不按也不悬停时：有点亮的按钮（.sel，比如打开了 Clawd 菜单）液滴就停在它下面，没有就收起来
  function rest(it) {
    const s = it.solo ? null : it.el.querySelector('button.sel'); it.selBtn = s;
    it.lens.tL = 0; if (s) { aim(it, s, 0, 0, it.lens.L < 0.04 && it.lens.G < 0.04); it.lens.tG = 1; } else it.lens.tG = 0;
  }
  // 液滴底下那个按钮的图标放大一点（CSS 里 .glass-lit）
  function light(it, b) { if (it.lit === b) return; if (it.lit) it.lit.classList.remove('glass-lit'); it.lit = b && !it.solo ? b : null; if (it.lit) it.lit.classList.add('glass-lit'); }
  // 橡皮筋：拉出去 d 像素，液滴只走 band(d, dim)，越拉越费劲，最多走 dim（iOS 列表拉到头的手感）
  const band = (d, dim) => Math.sign(d) * (1 - 1 / (Math.abs(d) * 0.55 / dim + 1)) * dim;
  // 拖着走：液滴跟着手指；拉过按钮条的两头，液滴贴着头被压扁，不跑出按钮条；竖着也只被拉过去一点；松手弹回
  addEventListener('pointermove', (e) => {
    for (const it of items) {
      if (!it.down || e.pointerId !== it.pid) continue;
      const ln = it.lens, r = it.el.getBoundingClientRect(), cy = r.top + r.height / 2, b = btnAt(it, e.clientX, e.clientY);
      it.moved += Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0);
      if (it.solo) { ln.tx = r.left + r.width / 2 + band(e.clientX - r.left - r.width / 2, 6); ln.ty = cy + band(e.clientY - cy, 4); continue; }
      if (b) { const br = b.getBoundingClientRect(); it.bw = br.width; it.bh = br.height; }
      const lo = r.left + it.bw / 2 + 3, hi = r.right - it.bw / 2 - 3, x = e.clientX;
      const over = x < lo ? x - lo : x > hi ? x - hi : 0, sq = Math.abs(band(over, 30)) * 0.62;
      ln.tw = it.bw - sq; ln.th = it.bh + Math.min(sq * 0.22, Math.max(0, r.height - 4 - it.bh));
      ln.tx = over < 0 ? lo - sq / 2 : over > 0 ? hi + sq / 2 : x;
      ln.ty = cy + band(e.clientY - cy, 8);
      light(it, b);
    }
  }, { passive: true });
  // 松手：拖到了别的按钮上就点那个按钮（浏览器自己的 click 这时落在按钮条上，main.js 不会当成点按钮）；液滴缩回去
  let synthUntil = 0;
  const up = (e) => {
    for (const it of items) {
      if (!it.down || (e.pointerId !== undefined && e.pointerId !== it.pid)) continue;
      it.down = false; const ln = it.lens, mouse = e.pointerType === 'mouse';
      const b = e.type === 'pointerup' ? btnAt(it, e.clientX, e.clientY) : null;
      if (b && b !== it.downBtn && !it.solo && !b.classList.contains('off')) { synthUntil = performance.now() + 450; b.click(); }
      if (b) aim(it, b, e.clientX, e.clientY, false);
      it.hoverBtn = mouse && !it.solo ? b : null; light(it, null);
      if (it.hoverBtn) { ln.tL = 0; ln.tG = HOVER; } else rest(it);
    }
  };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  // 拖着换了按钮时，有的浏览器还会在按下的那个按钮上再发一次 click：吃掉
  addEventListener('click', (e) => { if (e.isTrusted && performance.now() < synthUntil && e.target.closest && e.target.closest('#bar')) { e.stopPropagation(); e.preventDefault(); synthUntil = 0; } }, true);

  let on = false, rect = [0, 0, 0, 0], moving = false;
  const css = getComputedStyle(document.body);
  const opacityOf = (el) => { let o = 1; for (let n = el; n && n !== document.body; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden') return 0; o *= +s.opacity; } return o; };
  const ease = (cur, to, k) => { for (let i = 0; i < 4; i++) cur[i] += (to[i] - cur[i]) * k; return cur; };
  // 每帧：量出每块玻璃在屏幕上的位置、圆角、颜色，液滴弹一弹，光的方向跟着鼠标或倾斜
  function update(dt, VW, VH, oy = 0) { // VH：画布的高；oy：画布比可见区域往上多出来多少
    if (!on) return; const H = VH - oy;
    moving = false;
    const k = renderer.getContext().drawingBufferWidth / Math.max(1, VW), soft = parseFloat(css.getPropertyValue('--g-blur')) || 6;
    for (const it of items) {
      const r = it.el.getBoundingClientRect(), op = r.width > 0 ? opacityOf(it.el) : 0, U = it.U, ln = it.lens;
      if (U.uPanel.value && Math.abs(op - U.uOp.value) > 0.002) moving = true; // 菜单淡入淡出时保持 60 帧
      it.m.visible = op > 0.01; U.uOp.value = op;
      if (!it.m.visible) { it.down = false; ln.L = ln.Lv = ln.G = ln.Gv = 0; ln.tL = ln.tG = 0; it.hoverBtn = null; light(it, null); continue; }
      const st = getComputedStyle(it.el), sc = r.width / Math.max(1, it.el.offsetWidth), rad = (parseFloat(st.borderTopLeftRadius) || 0) * sc;
      // 颜色：换页时慢慢过渡（以前 CSS 的 background-color 有 0.5 秒过渡）
      const veil = parseColor(st.getPropertyValue('--g-veil'), [1, 1, 1, 0.08]), boost = it.el.id === 'bar' || U.uPanel.value ? 1 : 1.5;
      const kc = it.col ? 1 - Math.exp(-dt * 7) : 1; it.col = true;
      ease(it.veil, [veil[0], veil[1], veil[2], Math.min(0.9, veil[3] * boost)], kc); ease(it.edge, parseColor(st.getPropertyValue('--g-edge'), [1, 1, 1, 0.6]), kc);
      // 点亮状态变了（菜单被别处关掉、按钮刚被点亮）：液滴重新找地方停
      if (!it.down && !it.solo) { const s = it.el.querySelector('button.sel'); if (it.hoverBtn) ln.tG = it.hoverBtn === s ? 1 : HOVER; else if (s !== it.selBtn) rest(it); }
      ease(it.dtint, it.aimBtn && (ln.tL > 0 || ln.tG > 0) ? parseColor(getComputedStyle(it.aimBtn).getPropertyValue('--lens-tint'), [1, 1, 1, 0]) : [it.dtint[0], it.dtint[1], it.dtint[2], 0], it.col ? 1 - Math.exp(-dt * 16) : 1); // 液滴的颜色跟得快一点，点亮那一下就是橙的
      U.uVeil.value.fromArray(it.veil); U.uEdge.value.fromArray(it.edge); U.uDropTint.value.fromArray(it.dtint);
      const hw = r.width / 2, hh = r.height / 2, cx = r.left + hw, cy = r.top + hh;
      U.uBox.value.set(cx * k, (H - cy) * k, hw * k, hh * k); U.uRad.value = rad * k; U.uK.value = k;
      U.uBlur.value = soft * 0.22 * k; U.uBez.value = Math.min(16, Math.min(hh, Math.max(rad, 6)) * 0.72) * k;
      // 液滴：分几小步算弹簧，卡一下也不会飞出去
      const n = Math.max(1, Math.ceil(dt / (1 / 240))), h = dt / n;
      for (let i = 0; i < n; i++) {
        spring(ln, 'x', ln.tx, 30, 0.74, h); spring(ln, 'y', ln.ty, 30, 0.7, h);
        spring(ln, 'w', ln.tw, 26, 0.7, h); spring(ln, 'h', ln.th, 26, 0.7, h);
        spring(ln, 'L', ln.tL, 19, (calm.matches ? 1 : 0.48), h); spring(ln, 'G', ln.tG, 20, 0.85, h);
      }
      if (ln.tL === 0 && ln.L < 0.004 && Math.abs(ln.Lv) < 0.02) { ln.L = 0; ln.Lv = 0; }
      if (ln.tG === 0 && ln.G < 0.004 && Math.abs(ln.Gv) < 0.02) { ln.G = 0; ln.Gv = 0; }
      const L = Math.max(0, ln.L);
      // 走得快就顺着方向拉长、竖着压扁一点
      const st2 = calm.matches ? 1 : 1 + Math.min(0.32, Math.abs(ln.xv) / 2400), grow = 1 + 0.08 * L; // 麦克风按下整个大 8%（按钮条里的胶囊下面另算）
      let dx = ln.x, dy = ln.y, dw = ln.w / 2 * grow * st2, dh = ln.h / 2 * grow / Math.sqrt(st2);
      // 按钮条里的胶囊：按到底时比按钮条上下各高 4 像素，比按钮左右各宽 20 像素；没按到底时小一圈、藏在按钮条里。
      // 两头最多超出按钮条 4 像素（和上下一样），再往外就被挡住压扁
      if (!it.solo) {
        const ov = 4, sz = 0.62 + 0.38 * L, half = (r.height / 2 + ov) * sz;
        dh = half / Math.sqrt(st2); dw = (ln.w / 2 + 20) * sz * st2;
        const a = Math.max(r.left - ov, dx - dw), b = Math.min(r.right + ov, dx + dw); dx = (a + b) / 2; dw = Math.max(4, (b - a) / 2);
      }
      U.uL.value = L; U.uDrop.value.set(dx * k, (H - dy) * k, dw * k, dh * k);
      // 槽：比按钮左右各宽 5 像素，上下离按钮条的边 4 像素；靠近两头时贴到离边 4 像素的地方，圆角 = 按钮条圆角 - 4，和外框同心
      const G = it.solo ? 0 : Math.max(0, ln.G), ins = 4, L0 = r.left + ins, R0 = r.right - ins; let gl = ln.x - ln.w / 2 - 5, gr = ln.x + ln.w / 2 + 5;
      gl += (L0 - gl) * Math.min(1, Math.max(0, 1 - (gl - L0) / 14)); gr += (R0 - gr) * Math.min(1, Math.max(0, 1 - (R0 - gr) / 14));
      // 分隔线：槽或胶囊盖到它、离它不到 4 像素时淡出，不让一条竖线穿过去
      if (it.seps) for (const sp of it.seps) { const q = sp.getBoundingClientRect(), x = q.left + q.width / 2, near = Math.max(G * Math.min(1, Math.max(0, 1 - Math.max(gl - x, x - gr, 0) / 4)), it.solo ? 0 : Math.min(1, L) * Math.min(1, Math.max(0, 1 - Math.max(dx - dw - x, x - dx - dw, 0) / 4))), o = (1 - near).toFixed(2); if (sp.style.opacity !== o) sp.style.opacity = o === '1.00' ? '' : o; }
      U.uG.value = G; U.uGroove.value.set((gl + gr) / 2 * k, (H - cy) * k, Math.max(4, (gr - gl) / 2) * k, Math.max(4, hh - ins) * k); U.uGR.value = Math.max(2, Math.min(rad, hh) - ins) * k;
      if (L > 0 || ln.tL > 0 || ln.G > 0 || ln.tG > 0) moving = moving || Math.abs(ln.Gv) > 0.01 || Math.abs(ln.G - ln.tG) > 0.01 || Math.abs(ln.Lv) + Math.abs(ln.xv) / 60 + Math.abs(ln.yv) / 60 + Math.abs(ln.wv) / 60 > 0.01 || Math.abs(ln.L - ln.tL) > 0.01 || Math.abs(ln.x - ln.tx) > 0.2;
      // 要画的范围：玻璃和液滴，外面再留一圈影子
      const pad = 26, x0 = Math.min(r.left, dx - dw) - pad, x1 = Math.max(r.right, dx + dw) + pad, y0 = Math.min(r.top, dy - dh) - pad, y1 = Math.max(r.bottom, dy + dh) + pad;
      U.uQuad.value.set(x0 / VW * 2 - 1, (H - y1) / VH * 2 - 1, (x1 - x0) / VW * 2, (y1 - y0) / VH * 2);
      it.px = [x0 * k, (H - y1) * k, x1 * k, (H - y0) * k];
      // 光：默认从左上来；鼠标在玻璃附近时，亮线转向鼠标那边；手机允许读方向后跟着倾斜转
      let lx = -0.45, ly = 0.9;
      if (tilt && tilt.on && tilt.base) { lx += (tilt.r - tilt.base[0]) * 2; ly -= (tilt.d - tilt.base[1]) * 2; }
      else if (ptr && ptr.x >= 0) { const dx = ptr.x - cx, dy = cy - ptr.y, dd = Math.hypot(dx, dy), w = Math.max(0, 1 - dd / 320); if (dd > 1) { lx = lx * (1 - w) + dx / dd * w; ly = ly * (1 - w) + dy / dd * w; } }
      const Lt = U.uLight.value, ll = Math.hypot(lx, ly); if (ll > 1e-4) Lt.set(lx / ll, ly / ll); else Lt.set(-0.4472, 0.8944);
    }
  }
  // 把几块玻璃后面的画面（连柔化和折射要用到的一圈）复制下来，再画玻璃
  function draw(copy) {
    if (!on) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const it of items) { if (!it.m.visible || !it.px) continue; const p = it.px, pad = it.U.uBlur.value * 3 + it.U.uBez.value + 4 + (grab.silk ? 16 * it.U.uK.value : 0); x0 = Math.min(x0, p[0] - pad); y0 = Math.min(y0, p[1] - pad); x1 = Math.max(x1, p[2] + pad); y1 = Math.max(y1, p[3] + pad); }
    if (x1 <= x0) return;
    rect = [x0, y0, x1, y1];
    if (!copy(x0, y0, x1, y1, grab.silk)) { setOn(false); return; }
    const ac = renderer.autoClear; renderer.autoClear = false; renderer.shadowMap.needsUpdate = false; renderer.render(scene, cam); renderer.autoClear = ac;
  }
  function setOn(v) { on = v; document.documentElement.classList.toggle('wglass', v); if (!v) for (const it of items) { it.m.visible = false; light(it, null); } }
  // 判断画面变没变时要看的数
  function sig(sp) {
    sp(on ? 1 : 0); if (!on) return;
    for (const it of items) {
      sp(it.m.visible ? 1 : 0); if (!it.m.visible) continue; const U = it.U; sp(U.uOp.value); sp(U.uRad.value); sp(U.uBlur.value); sp(U.uL.value); sp(U.uG.value);
      for (const v of [U.uQuad.value, U.uBox.value, U.uDrop.value, U.uGroove.value, U.uVeil.value, U.uEdge.value, U.uDropTint.value]) { sp(v.x); sp(v.y); sp(v.z); sp(v.w); }
      sp(U.uLight.value.x); sp(U.uLight.value.y);
    }
  }
  return { update, draw, sig, setOn, isOn: () => on, busy: () => on && moving, items, rect: () => rect };
}
