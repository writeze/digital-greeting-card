// 一张会弯的纸：21 × 9 个质点的网格，位置法（PBD）。
// 相邻的点之间距离不变（纸不会被拉长），隔着的点尽量在一条直线上（纸有挺度），
// 受重力、空气阻力（迎风面大的地方阻力大）、快贴到下面那页时的气垫，以及手指捏住的那一点。
// 坐标是世界坐标：书脊在 x=0，右页 x>0，左页 x<0，y 向上，z 朝读者。单位厘米。
export const NU = 20, NV = 8, R = NU + 1, K = NV + 1, NP = R * K;
const G = -430, IT = 3;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// 夹在书里的东西把纸撑开多少：书脊那边被装订压着只撑开四成，到六成宽的地方撑满，再往书口略微收一点。t 是离书脊的比例
const BOW = 0.4, ss = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
let PW = 19;
export const bow = (t) => BOW + (1 - BOW) * ss(t / 0.6) - 0.1 * ss((t - 0.6) / 0.4);
// 书页表面的高度：离书脊 x 厘米处。F 撑得最高的地方，b 其中多少是夹着的东西撑起来的，g 书脊沟底的高度，xc 沟有多宽
export function surf(p, x) { const y = p.b ? p.F - p.b * (1 - bow(x / PW)) : p.F; if (x >= p.xc) return y; const u = x / p.xc; return y - p.dg * (1 - u) * (1 - u); }
export function setSurf(p, F, g, dip, b = 0) { const F0 = F - b * (1 - BOW); p.F = F; p.b = b; p.dg = (F0 - g) * dip; p.g = F0 - p.dg; p.xc = 1.2 + 1.5 * Math.abs(p.dg); return p; }
// 夹过东西的纸，外边和两个角会翘起来一点，每张翘得不一样。t 离书脊的比例，v 从上到下 0..1，a 最多翘多少厘米，seed 哪一张
export function lift(t, v, a, seed) { const e = ss((t - 0.55) / 0.45), c = 2 * v - 1; return a * e * (0.3 + 0.7 * c * c) * (0.62 + 0.38 * Math.sin(v * 5.2 + seed * 2.4)); }

// 约束只和纸的尺寸有关，所有的纸共用一份
let T = null;
function topo(w, d) {
  if (T) return T; PW = w;
  const du = w / NU, dv = d / NV, E = [], B = [], at = (i, j) => j * R + i;
  for (let i = 0; i < NU; i++) for (let j = 0; j < K; j++) E.push([at(i, j), at(i + 1, j), du, 1]);
  for (let i = 1; i < R; i++) for (let j = 0; j < NV; j++) E.push([at(i, j), at(i, j + 1), dv, 1]);
  const dg = Math.hypot(du, dv); for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { E.push([at(i, j), at(i + 1, j + 1), dg, 0.85]); E.push([at(i + 1, j), at(i, j + 1), dg, 0.85]); }
  // 弯：沿宽度方向隔 1、2、4 格各一层，整张纸能撑起一个大弧；书脊边上第一格是折痕，很软
  for (const [st, k] of [[1, 0.5], [2, 0.34], [4, 0.2]]) for (let i = st; i + st < R; i++) for (let j = 0; j < K; j++) B.push([at(i - st, j), at(i, j), at(i + st, j), i - st === 0 ? 0.02 : k]);
  for (const [st, k] of [[1, 0.6], [2, 0.5], [4, 0.4]]) for (let i = 1; i < R; i++) for (let j = st; j + st < K; j++) B.push([at(i, j - st), at(i, j), at(i, j + st), k]);
  const soft = (k) => 1 - Math.pow(1 - k, 1 / IT);
  T = { du, dv, nE: E.length, nB: B.length, EA: new Int16Array(E.length * 2), EL: new Float64Array(E.length), EK: new Float64Array(E.length), BA: new Int16Array(B.length * 3), BK: new Float64Array(B.length) };
  E.forEach((e, n) => { T.EA[2 * n] = e[0] * 3; T.EA[2 * n + 1] = e[1] * 3; T.EL[n] = e[2]; T.EK[n] = e[3] === 1 ? 1 : soft(e[3]); });
  B.forEach((b, n) => { for (let q = 0; q < 3; q++) T.BA[3 * n + q] = b[q] * 3; T.BK[n] = soft(b[3]); });
  return T;
}

export class Sheet {
  constructor(w, d) {
    this.w = w; this.d = d; this.T = topo(w, d);
    this.X = new Float64Array(NP * 3); this.P = new Float64Array(NP * 3); this.V = new Float64Array(NP * 3); this.U = new Float64Array(NP * 3); this.N = new Float32Array(NP * 3); this.Q = new Float64Array(R * 2);
    this.R = { F: 0, b: 0, g: 0, dg: 0, xc: 1 }; this.L = { F: 0, b: 0, g: 0, dg: 0, xc: 1 }; // 右边、左边的落点
    this.root = 0; this.awake = false; this.settle = 0; this.quiet = 0; this.side = 0; this.vmax = 0;
    this.grip = null;     // 手捏住的点：{ s, zr, x, y, k }
    this.up = [0, 0]; this.seed = 0; // 平放时外边翘多少：放在右边、放在左边
    this.blow = 0;        // 往左（+）往右（-）的推力：松手以后让它翻过去
  }
  // 平放的样子：沿着下面那摞纸的表面，按弧长铺开
  rest(left) {
    const p = left ? this.L : this.R, Q = this.Q, du = this.T.du, sg = left ? -1 : 1, M = 6; let x = 0, y = surf(p, 0); Q[0] = 0; Q[1] = y;
    for (let i = 1; i < R; i++) { for (let m = 0; m < M; m++) { const h = du / M, y1 = surf(p, x + h), dy = y1 - y, l = Math.hypot(h, dy); x += h * h / l; y = surf(p, x); } Q[2 * i] = sg * x; Q[2 * i + 1] = y; }
    return Q;
  }
  // 直接放到某一边（不动的时候用）；k<1 时只靠过去一部分
  lay(left, k = 1) {
    const Q = this.rest(left), X = this.X, dv = this.T.dv, z0 = -this.d / 2, a = this.up[left ? 1 : 0]; let err = 0;
    for (let j = 0; j < K; j++) for (let i = 0; i < R; i++) {
      const q = (j * R + i) * 3, tx = Q[2 * i], ty = Q[2 * i + 1] + (a ? lift(i / NU, j / NV, a, this.seed) : 0), tz = z0 + j * dv;
      if (k === 1) { X[q] = tx; X[q + 1] = ty; X[q + 2] = tz; } else { err = Math.max(err, Math.abs(tx - X[q]) + Math.abs(ty - X[q + 1])); X[q] += (tx - X[q]) * k; X[q + 1] += (ty - X[q + 1]) * k; X[q + 2] += (tz - X[q + 2]) * k; }
    }
    return err;
  }
  wake() { if (!this.awake) { this.awake = true; this.V.fill(0); } this.quiet = 0; this.settle = 0; }
  kick(v) { this.wake(); for (let j = 0; j < K; j++) for (let i = 1; i < R; i++) this.V[(j * R + i) * 3 + 1] += v * (i / NU) * (i / NU); }
  normals() {
    const X = this.X, N = this.N;
    for (let j = 0; j < K; j++) for (let i = 0; i < R; i++) {
      const a = (j * R + (i < NU ? i + 1 : i)) * 3, b = (j * R + (i > 0 ? i - 1 : i)) * 3, c = ((j < NV ? j + 1 : j) * R + i) * 3, d = ((j > 0 ? j - 1 : j) * R + i) * 3;
      const ux = X[a] - X[b], uy = X[a + 1] - X[b + 1], uz = X[a + 2] - X[b + 2], vx = X[c] - X[d], vy = X[c + 1] - X[d + 1], vz = X[c + 2] - X[d + 2];
      const nx = vy * uz - vz * uy, ny = vz * ux - vx * uz, nz = vx * uy - vy * ux, l = Math.hypot(nx, ny, nz) || 1, q = (j * R + i) * 3; N[q] = nx / l; N[q + 1] = ny / l; N[q + 2] = nz / l;
    }
  }
  floor(x) { return x >= 0 ? surf(this.R, x) : surf(this.L, -x); }
  step(dt) {
    const { X, P, V, U, N, T } = this, { EA, EL, EK, nE, BA, BK, nB } = T, root = this.root, z0 = -this.d / 2, dv = T.dv, n3 = NP * 3;
    const damp = 1 - 0.5 * dt, blow = this.blow;
    for (let q = 0; q < n3; q += 3) {
      const i = (q / 3) % R;
      if (i === 0) { P[q] = X[q] = 0; P[q + 1] = X[q + 1] = root; P[q + 2] = X[q + 2] = z0 + ((q / 3 - i) / R) * dv; V[q] = V[q + 1] = V[q + 2] = 0; continue; }
      let vx = V[q], vy = V[q + 1] + G * dt, vz = V[q + 2]; const x = X[q], y = X[q + 1], nx = N[q], ny = N[q + 1], nz = N[q + 2];
      if (blow) { const l = Math.hypot(x, y - root) || 1, f = i / NU * dt / l; vx -= (y - root) * f * blow; vy += x * f * blow; }
      const vn = vx * nx + vy * ny + vz * nz, k = Math.min(0.8, dt * (2.0 + 0.075 * Math.abs(vn))) ; vx -= nx * vn * k; vy -= ny * vn * k; vz -= nz * vn * k;
      const gap = y - this.floor(x); if (gap < 3 && vy < 0) { const c = 1 - gap / 3; vy *= 1 - Math.min(0.5, dt * 20 * c * c); } // 气垫：纸和下面那页之间的空气要先挤出去
      P[q] = x + vx * damp * dt; P[q + 1] = y + vy * damp * dt; P[q + 2] = X[q + 2] + vz * damp * dt;
    }
    const gp = this.grip; let gi, gw;
    if (gp) { const fi = clamp(gp.s / this.w * NU, 1, NU - 0.001), fj = clamp((gp.zr + 1) / 2 * NV, 0, NV - 0.001), i0 = fi | 0, j0 = fj | 0, a = fi - i0, b = fj - j0; gi = [(j0 * R + i0) * 3, (j0 * R + i0 + 1) * 3, ((j0 + 1) * R + i0) * 3, ((j0 + 1) * R + i0 + 1) * 3]; gw = [(1 - a) * (1 - b), a * (1 - b), (1 - a) * b, a * b]; }
    for (let it = 0; it < IT; it++) {
      for (let n = 0; n < nB; n++) {
        const a = BA[3 * n], b = BA[3 * n + 1], c = BA[3 * n + 2], wa = a % (R * 3) ? 1 : 0, k = BK[n] / (wa + 5);
        const ex = (P[a] + P[c] - 2 * P[b]) * k, ey = (P[a + 1] + P[c + 1] - 2 * P[b + 1]) * k, ez = (P[a + 2] + P[c + 2] - 2 * P[b + 2]) * k;
        if (wa) { P[a] -= ex; P[a + 1] -= ey; P[a + 2] -= ez; } P[c] -= ex; P[c + 1] -= ey; P[c + 2] -= ez; P[b] += 2 * ex; P[b + 1] += 2 * ey; P[b + 2] += 2 * ez;
      }
      if (gp) { let px = 0, py = 0, ww = 0; for (let m = 0; m < 4; m++) { px += P[gi[m]] * gw[m]; py += P[gi[m] + 1] * gw[m]; ww += gw[m] * gw[m]; } const k = gp.k / ww, dx = (gp.x - px) * k, dy = (gp.y - py) * k; for (let m = 0; m < 4; m++) { P[gi[m]] += dx * gw[m]; P[gi[m] + 1] += dy * gw[m]; } }
      for (let n = 0; n < nE; n++) {
        const a = EA[2 * n], b = EA[2 * n + 1], dx = P[b] - P[a], dy = P[b + 1] - P[a + 1], dz = P[b + 2] - P[a + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-9, wa = a % (R * 3) ? 1 : 0, c = (l - EL[n]) / l * EK[n] / (wa + 1);
        if (wa) { P[a] += dx * c; P[a + 1] += dy * c; P[a + 2] += dz * c; } P[b] -= dx * c; P[b + 1] -= dy * c; P[b + 2] -= dz * c;
      }
      for (let q = 3; q < n3; q += 3) { const i = (q / 3) % R; if (!i) continue; // 到书脊的距离不超过纸的长度；不穿到下面那页里
        const x = P[q], dy = P[q + 1] - root, m = i * T.du * 1.001, l2 = x * x + dy * dy; if (l2 > m * m) { const s = m / Math.sqrt(l2); P[q] = x * s; P[q + 1] = root + dy * s; }
        const f = this.floor(P[q]); if (P[q + 1] < f) P[q + 1] = f; }
    }
    let vm = 0;
    for (let q = 0; q < n3; q += 3) {
      const on = P[q + 1] < this.floor(P[q]) + 0.015, fr = on ? 0.94 : 1;
      let vx = (P[q] - X[q]) / dt, vy = (P[q + 1] - X[q + 1]) / dt, vz = (P[q + 2] - X[q + 2]) / dt; vx *= fr; vz *= fr * 0.97; if (on && vy > 0) vy *= 0.2;
      V[q] = vx; V[q + 1] = vy; V[q + 2] = vz; X[q] = P[q]; X[q + 1] = P[q + 1]; X[q + 2] = P[q + 2];
    }
    // 纸的内摩擦：相邻的点速度互相靠拢，细碎的抖动很快停下来，整张纸的动作不受影响
    U.set(V);
    for (let j = 0; j < K; j++) for (let i = 1; i < R; i++) {
      const q = (j * R + i) * 3; let n = 1, a = U[q - 3], b = U[q - 2], c = U[q - 1];
      if (i < NU) { n++; a += U[q + 3]; b += U[q + 4]; c += U[q + 5]; } if (j > 0) { n++; a += U[q - R * 3]; b += U[q - R * 3 + 1]; c += U[q - R * 3 + 2]; } if (j < NV) { n++; a += U[q + R * 3]; b += U[q + R * 3 + 1]; c += U[q + R * 3 + 2]; }
      V[q] += 0.16 * (a / n - U[q]); V[q + 1] += 0.16 * (b / n - U[q + 1]); V[q + 2] += 0.16 * (c / n - U[q + 2]);
      const v = Math.abs(V[q]) + Math.abs(V[q + 1]); if (v > vm) vm = v;
    }
    this.vmax = vm;
  }
  // 第 c 列的平均位置，绕书脊的角度：0 右边，π 左边
  colAngle(c) { let x = 0, y = 0; for (let j = 0; j < K; j++) { x += this.X[(j * R + c) * 3]; y += this.X[(j * R + c) * 3 + 1]; } let a = Math.atan2(y / K - this.root, x / K); if (a < -Math.PI / 2) a += 2 * Math.PI; return a; }
  // 翻了多少：0 = 平放在右边，π = 平放在左边
  turn(c = 9) {
    const a = this.colAngle(c), xr = c * this.T.du, r = Math.atan2(surf(this.R, xr) - this.root, xr), l = Math.atan2(surf(this.L, xr) - this.root, xr); // 两边平放时的角度
    return clamp((a - r) / (Math.PI - l - r), 0, 1) * Math.PI;
  }
  tipGap() { let m = 0; for (let j = 0; j < K; j++) { const q = (j * R + NU) * 3; m += this.X[q + 1] - this.floor(this.X[q]); } return m / K; }
  // 纸上某点：离书脊 s 厘米、第 zr 行（-1 上边，+1 下边）。超出页边就顺着最后一段往外延
  point(s, zr, out, nrm) {
    const X = this.X, N = this.N, fi = s / this.T.du, fj = (zr + 1) / 2 * NV, i0 = clamp(Math.floor(fi), 0, NU - 1), j0 = clamp(Math.floor(fj), 0, NV - 1), a = fi - i0, b = fj - j0, p = (j0 * R + i0) * 3, pr = p + 3, pd = p + R * 3, pe = pd + 3;
    const L = (A, q, u, v) => { const t = A[p + q] + (A[pr + q] - A[p + q]) * u, m = A[pd + q] + (A[pe + q] - A[pd + q]) * u; return t + (m - t) * v; };
    out.set(L(X, 0, a, b), L(X, 1, a, b), L(X, 2, a, b));
    if (nrm) { const u = clamp(a, 0, 1), v = clamp(b, 0, 1); nrm.set(L(N, 0, u, v), L(N, 1, u, v), L(N, 2, u, v)).normalize(); }
    return out;
  }
  tangent(s, zr) { const i = clamp(Math.floor(s / this.T.du), 0, NU - 1), j = clamp(Math.round((zr + 1) / 2 * NV), 0, NV), q = (j * R + i) * 3; return Math.atan2(this.X[q + 4] - this.X[q + 1], this.X[q + 3] - this.X[q]); }
}

// 两张同时在空中的纸：后一张（B）不能翻到前一张（A）前面
export function keepOrder(A, B) {
  const a = A.X, b = B.X, ra = A.root;
  for (let q = 3; q < NP * 3; q += 3) {
    if (!((q / 3) % R)) continue; const ax = a[q], ay = a[q + 1] - ra, bx = b[q], by = b[q + 1] - ra, la = Math.hypot(ax, ay), lb = Math.hypot(bx, by); if (la < 0.5 || lb < 0.5) continue;
    const sn = (ax * by - ay * bx) / (la * lb); if (sn < -0.004 || ax * bx + ay * by < -0.3 * la * lb) continue;
    const h = (sn + 0.004) / 2, wa = A.awake ? 1 : 0, wb = B.awake ? 1 : 0, w = wa + wb; if (!w) continue; const fa = 2 * h * wa / w, fb = 2 * h * wb / w;
    a[q] -= ay * fa; a[q + 1] += ax * fa; b[q] += by * fb; b[q + 1] -= bx * fb;
    const v = (A.V[q] + B.V[q]) / 2, u = (A.V[q + 1] + B.V[q + 1]) / 2; if (wa && wb) { A.V[q] = B.V[q] = v; A.V[q + 1] = B.V[q + 1] = u; }
  }
}
