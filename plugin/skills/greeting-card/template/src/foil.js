// 烫箔和镭射：给一块印好的面加上金属。金属在哪、是哪一种，由一张遮罩图决定：
//   R：有多少箔（0 是普通印刷，255 全是箔）；G：0 是烫金那种单色金属，255 是会分出彩虹的镭射膜；B：镭射纹路的方向（0–255 对应转一圈）
// 印刷的颜色当成透明油墨盖在箔上，所以黑线还是黑的，红色变成红色金属。
// 反光只跟三样东西走：看过去的角度、鼠标、手机的倾斜。没有自己会动的动画，画面不变时主循环照样可以不重画。
import * as THREE from 'three';

// 鼠标、手机倾斜带来的偏转，所有箔共用；main.js 每帧更新
export const foilTilt = { value: new THREE.Vector2() };
const _to = new THREE.Vector2();
export function foilUpdate(dt, tilt, ptr, VW, VH) {
  if (tilt && tilt.on && tilt.base) _to.set((tilt.r - tilt.base[0]) * 0.9, (tilt.d - tilt.base[1]) * 0.9);
  else if (ptr && ptr.x >= 0) _to.set((ptr.x / VW - 0.5) * 0.34, (ptr.y / VH - 0.5) * 0.26);
  _to.clampScalar(-0.5, 0.5);
  const v = foilTilt.value; if (v.distanceToSquared(_to) < 1e-8) return; v.lerp(_to, 1 - Math.exp(-dt * 7)); if (v.distanceToSquared(_to) < 1e-7) v.copy(_to);
}

const HEAD = `
uniform sampler2D uFoilMask; uniform vec2 uFoilTilt; uniform vec3 uFoilTint; uniform vec4 uFoil; // uFoil：横向多少格、纵向多少格、格子的起伏、磨损
varying vec3 vFoilP; varying vec3 vFoilT; varying vec3 vFoilB; varying vec3 vFoilN;
float fh(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 fh2(vec2 p){ float n = fh(p); return vec2(n, fh(p + n + 7.1)); }
float fn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(fh(i), fh(i + vec2(1., 0.)), f.x), mix(fh(i + vec2(0., 1.)), fh(i + vec2(1., 1.)), f.x), f.y); }
// 房间里的光：头顶一扇大窗、旁边一条窄灯，其余是柔和的天花板。箔像镜子一样把它们照出来，所以转一下角度就有亮带扫过去
float foilEnv(vec3 r){
  float s = r.x * .92 + r.z * .5 + .3;
  float win = smoothstep(.30, .12, abs(s - .02)), slit = smoothstep(.09, .03, abs(s + .55)), slit2 = smoothstep(.07, .02, abs(s - .58));
  return .3 + .26 * clamp(r.y, 0., 1.) + .95 * win + .8 * slit + .6 * slit2;
}
// 光栅分出来的颜色：x 走一轮是一级光谱，红绿蓝先后亮起，两级之间有一段不亮
vec3 foilSpec(float x){ x = fract(x); vec3 d = (vec3(x) - vec3(.68, .47, .27)) / vec3(.17, .16, .15); vec3 a = max(1. - d * d, 0.); return a * a * (3. - 2. * a); }
`;
const BODY = `
{
  vec3 fm = texture2D(uFoilMask, vMapUv).rgb;
  if (fm.r > .01) {
    vec2 q = vMapUv * uFoil.xy, cell = floor(q), fr = fract(q), rn = fh2(cell) - .5;
    vec2 px = fwidth(q); float fine = clamp(1.6 - max(px.x, px.y) * 2.4, 0., 1.);           // 离得远、一格不到两个像素时，格子淡掉，不闪
    float wf = mix(uFoil.x * .07, 7., fm.g); vec2 wav = vec2(fn(vMapUv * wf + 3.), fn(vMapUv * wf + 11.)) - .5;                      // 箔面不是完全平的
    vec2 sl = rn * uFoil.z * fine * mix(.3, 1., fm.g) + wav * mix(.3, .16, fm.g) + (vMapUv - .5) * .22 + uFoilTilt;
    vec3 T = normalize(vFoilT), Bt = normalize(vFoilB), Nf = normalize(vFoilN), V = normalize(cameraPosition - vFoilP);
    vec3 n = normalize(Nf + T * sl.x + Bt * sl.y), r = reflect(-V, n);
    float env = foilEnv(r), lum = max(dot(diffuseColor.rgb, vec3(.2126, .7152, .0722)), .015);
    float shade = clamp(dot(outgoingLight, vec3(.2126, .7152, .0722)) / lum / 1.12, .32, 1.12); // 在影子里也要暗下来
    // 单色金属：颜色乘上照出来的光，最亮的地方偏白
    float me = smoothstep(.3, 1.35, env); vec3 metal = mix(uFoilTint * uFoilTint * .42, uFoilTint * .98, smoothstep(0., .55, me)); metal = mix(metal, mix(uFoilTint, vec3(1., .95, .8), .5) * 1.06, smoothstep(.66, 1., me));
    // 镭射：纹路方向 + 看过去的角度，决定这一格现在是什么颜色
    float ga = fm.b * 6.2832 + (rn.x * .42) * fine; vec2 gd = vec2(cos(ga), sin(ga));
    vec2 h = vec2(dot(V, T), dot(V, Bt)) + vec2(-.386, .45) + sl * 2.;
    float ph = dot(h, gd) * 1.55; vec3 sp = foilSpec(ph) + .55 * foilSpec(ph * .5 + .21);
    vec3 laser = vec3(.80, .83, .88) * (.34 + .5 * env) * .92 + sp * (.34 + .34 * env) * (1. - .35 * abs(rn.y));
    vec3 foil = mix(metal, laser, fm.g);
    // 压进去的细方格
    vec2 e = min(fr, 1. - fr); float ln = 1. - smoothstep(.0, .09, min(e.x, e.y)); foil *= 1. - .2 * ln * fine;
    // 磨损：小颗粒没压上，露出下面印的颜色；靠近箔的边上更多
    float gr = fn(vMapUv * uFoil.xy * 5.3) * .6 + fn(vMapUv * uFoil.xy * 11.7) * .4, keep = smoothstep(uFoil.w * .62 - .02, uFoil.w * .62 + .1, gr - (1. - fm.r) * .35);
    vec3 ink = mix(vec3(1.), diffuseColor.rgb, uFoilInk);
    outgoingLight = mix(outgoingLight, foil * ink * shade, smoothstep(.02, .6, fm.r) * mix(1., keep, step(.001, uFoil.w)));
  }
}
#include <opaque_fragment>`;

// mat：已经有 map 的 Lambert 材质。mask：遮罩贴图。tint：金属的颜色（线性）。ink：印刷颜色当油墨盖上去多少（0 不盖）
export function applyFoil(mat, mask, { tint = '#eeb64a', cells = [22, 22], facet = 0.2, wear = 0, ink = 1 } = {}) {
  const U = { uFoilMask: { value: mask }, uFoilTilt: foilTilt, uFoilTint: { value: new THREE.Color(tint) }, uFoil: { value: new THREE.Vector4(cells[0], cells[1], facet, wear) }, uFoilInk: { value: ink } };
  const before = mat.onBeforeCompile, key = mat.customProgramCacheKey ? mat.customProgramCacheKey.bind(mat) : () => '', own = Object.prototype.hasOwnProperty.call(mat, 'onBeforeCompile') || Object.prototype.hasOwnProperty.call(mat, 'customProgramCacheKey');
  const k0 = own ? key() : '';
  mat.userData.foil = U;
  mat.customProgramCacheKey = () => k0 + 'foil2';
  mat.onBeforeCompile = (sh, r) => {
    if (before) before.call(mat, sh, r);
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFoilP; varying vec3 vFoilT; varying vec3 vFoilB; varying vec3 vFoilN;')
      .replace('#include <project_vertex>', '#include <project_vertex>\n{ mat3 fm3 = mat3(modelMatrix); vFoilP = (modelMatrix * vec4(transformed, 1.)).xyz; vFoilN = normalize(fm3 * normal); vFoilT = normalize(fm3[0]); vFoilB = normalize(cross(vFoilN, vFoilT)); }');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uFoilInk;' + HEAD).replace('#include <opaque_fragment>', BODY);
  };
  return mat;
}
