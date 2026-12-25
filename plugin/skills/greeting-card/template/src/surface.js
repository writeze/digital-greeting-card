// 纸和布的表面细节，全部用代码生成，不需要图片文件：
// - 纸：低频的起伏（纸不是绝对平的）+ 纤维和纸面的细小颗粒，做成法线贴图，只改变受光，不改印刷的颜色
// - 布：平纹布的经纬线，一上一下交错，做成法线贴图，给封面、书脊和书板侧边用
// - 卡片外轮廓：从贴图的透明度描出来，用来给立起来的卡片做出侧边（卡纸的厚度）

export function rng(seed = 1) { let s = (seed >>> 0) || 1; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// 可平铺的值噪声：一张图上 cells × cells 个格子，格子之间平滑过渡
function tileNoise(size, cells, r) {
  const g = new Float32Array(cells * cells); for (let i = 0; i < g.length; i++) g[i] = r();
  const out = new Float32Array(size * size), k = cells / size, sm = (t) => t * t * (3 - 2 * t);
  for (let y = 0; y < size; y++) {
    const fy = y * k, y0 = Math.floor(fy), sy = sm(fy - y0), ya = (y0 % cells) * cells, yb = ((y0 + 1) % cells) * cells;
    for (let x = 0; x < size; x++) {
      const fx = x * k, x0 = Math.floor(fx), sx = sm(fx - x0), xa = x0 % cells, xb = (x0 + 1) % cells;
      const top = g[ya + xa] + (g[ya + xb] - g[ya + xa]) * sx, bot = g[yb + xa] + (g[yb + xb] - g[yb + xa]) * sx;
      out[y * size + x] = top + (bot - top) * sy;
    }
  }
  return out;
}

// 高度图 → 法线贴图（切线空间，可平铺）。画布的 y 向下，贴图的 v 向上，所以 y 方向的符号反过来
function toNormal(H, size, strength) {
  const c = cv(size, size), g = c.getContext('2d'), img = g.createImageData(size, size), d = img.data;
  const at = (x, y) => H[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const nx = -(at(x + 1, y) - at(x - 1, y)) * strength, ny = (at(x, y + 1) - at(x, y - 1)) * strength, l = Math.hypot(nx, ny, 1);
    const p = (y * size + x) * 4; d[p] = (nx / l * 0.5 + 0.5) * 255; d[p + 1] = (ny / l * 0.5 + 0.5) * 255; d[p + 2] = (1 / l * 0.5 + 0.5) * 255; d[p + 3] = 255;
  }
  g.putImageData(img, 0, 0); return c;
}

// 纸：一张图对应大约 6 厘米见方的纸
export function paperNormal(size = 512, seed = 7) {
  const r = rng(seed), lo = tileNoise(size, 3, r), mid = tileNoise(size, 14, r), hi = tileNoise(size, 110, r);
  const H = new Float32Array(size * size);
  for (let i = 0; i < H.length; i++) H[i] = lo[i] * 5.0 + mid[i] * 0.6 + hi[i] * 0.32 + (r() - 0.5) * 0.06;
  // 纤维：短、略弯、微微凸起的细丝
  const n = Math.round(size * size / 240);
  for (let k = 0; k < n; k++) {
    let x = r() * size, y = r() * size, a = r() * Math.PI * 2; const len = 4 + r() * r() * 28, bend = (r() - 0.5) * 0.1, h = 0.04 + r() * 0.07;
    for (let s = 0; s < len; s++) { const ix = ((Math.floor(x) % size) + size) % size, iy = ((Math.floor(y) % size) + size) % size; H[iy * size + ix] += h; x += Math.cos(a); y += Math.sin(a); a += bend; }
  }
  return toNormal(H, size, 2.6);
}

// 布：平纹，threads 根经线 × threads 根纬线一张图（偶数，保证能平铺）
export function clothNormal(size = 256, threads = 24, seed = 3) {
  const r = rng(seed), p = size / threads, slub = tileNoise(size, threads, r), fuzz = tileNoise(size, size / 2, r);
  const H = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / p, v = y / p, iu = Math.floor(u), iv = Math.floor(v), fu = u - iu, fv = v - iv;
    const across = (t) => Math.pow(Math.max(0, Math.sin(Math.PI * t)), 0.55); // 一根线的横截面
    const over = ((iu + iv) & 1) === 0; // 这一格是经线压在上面还是纬线压在上面
    const h = over ? 0.55 + 0.45 * across(fv) * Math.sin(Math.PI * fu) : 0.55 + 0.45 * across(fu) * Math.sin(Math.PI * fv);
    const i = y * size + x; H[i] = h * (0.82 + 0.36 * slub[i]) + (fuzz[i] - 0.5) * 0.12;
  }
  return toNormal(H, size, 1.6);
}

// 纸边：一张厚卡纸的断面。上下是面纸，亮；中间是纸芯，暗一点，有横着的纤维
export function plyEdge(w = 256, h = 32, seed = 5) {
  const r = rng(seed), c = cv(w, h), g = c.getContext('2d'), k = g.createLinearGradient(0, 0, 0, h);
  k.addColorStop(0, '#fffaf0'); k.addColorStop(0.16, '#fbf4e6'); k.addColorStop(0.24, '#e9dcc4'); k.addColorStop(0.78, '#e2d3b8'); k.addColorStop(0.86, '#f3e9d6'); k.addColorStop(1, '#d9cbb2'); g.fillStyle = k; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { const y = h * (0.22 + 0.6 * r()), x = r() * w, l = 4 + r() * 22; g.fillStyle = r() < 0.55 ? `rgba(150,126,92,${0.08 + r() * 0.2})` : `rgba(255,250,238,${0.15 + r() * 0.3})`; g.fillRect(x, y, l, 1); if (x + l > w) g.fillRect(0, y, x + l - w, 1); }
  return c;
}

// 一批画布先缩小拼到一张图上，像素一次读回来。一张一张读，每张都要等显卡，几十张要一秒多
const SMALL = new WeakMap(), MASK = new WeakMap();
export function readSmall(list, res = 160) {
  const L = [...new Set(list)].filter((c) => c && !c.baked && !SMALL.has(c) && c.height < c.width * 8); if (!L.length) return;
  if (L.length > 60) { for (let i = 0; i < L.length; i += 60) readSmall(L.slice(i, i + 60), res); return; } // 一次最多拼 60 张，图不会太高
  const at = [], AW = (res + 64) * 6; let x = 0, y = 0, row = 0; for (const c of L) { const h = Math.max(8, Math.round(res * c.height / c.width)), rh = Math.max(h, 64); if (x + res + 64 > AW) { x = 0; y += row; row = 0; } at.push([x, y, h]); x += res + 64; row = Math.max(row, rh); }
  const s = cv(AW, y + row), g = s.getContext('2d'); L.forEach((c, i) => { const [a, b, h] = at[i]; g.drawImage(c, a, b, res, h); g.drawImage(c, a + res, b, 64, 64); });
  const px = g.getImageData(0, 0, AW, y + row).data, cut = (a, b, w, h) => { const d = new Uint8ClampedArray(w * h * 4); for (let j = 0; j < h; j++) d.set(px.subarray(((b + j) * AW + a) * 4, ((b + j) * AW + a + w) * 4), j * w * 4); return d; };
  L.forEach((c, i) => { const [a, b, h] = at[i]; SMALL.set(c, { w: res, h, d: cut(a, b, res, h) }); const q = cut(a + res, b, 64, 64), m = new Uint8Array(4096); for (let k = 0; k < 4096; k++) m[k] = q[k * 4 + 3]; MASK.set(c, m); });
}
export const maskOf = (c) => MASK.get(c);

// 从图片透明度描出外轮廓（行进方块法），返回若干闭合折线，坐标 0..1，y 向下。只要外轮廓，不要里面的洞
export function outlines(img, res = 128, thr = 0.5) {
  if (img.loops) return img.loops;
  const W = res, H = Math.max(8, Math.round(res * img.height / img.width)), kept = SMALL.get(img);
  let d; if (kept && kept.w === W && kept.h === H) d = kept.d; else { const c = cv(W, H), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, W, H); d = g.getImageData(0, 0, W, H).data; }
  const A = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : d[(y * W + x) * 4 + 3] / 255);
  const pos = new Map(), nb = new Map(), key = (i, j, v) => ((j + 2) * (W + 4) + i + 2) * 2 + v; // 每条格子边一个整数编号
  const pt = (k, x, y) => { if (!pos.has(k)) pos.set(k, [x, y]); return k; };
  const link = (a, b) => { (nb.get(a) || nb.set(a, []).get(a)).push(b); (nb.get(b) || nb.set(b, []).get(b)).push(a); };
  const lerpT = (a, b) => (Math.abs(b - a) < 1e-6 ? 0.5 : (thr - a) / (b - a));
  for (let j = -1; j < H; j++) for (let i = -1; i < W; i++) {
    const tl = A(i, j), tr = A(i + 1, j), br = A(i + 1, j + 1), bl = A(i, j + 1);
    const cs = (tl > thr ? 8 : 0) | (tr > thr ? 4 : 0) | (br > thr ? 2 : 0) | (bl > thr ? 1 : 0);
    if (cs === 0 || cs === 15) continue;
    const T = () => pt(key(i, j, 0), i + 0.5 + lerpT(tl, tr), j + 0.5), B = () => pt(key(i, j + 1, 0), i + 0.5 + lerpT(bl, br), j + 1.5);
    const L = () => pt(key(i, j, 1), i + 0.5, j + 0.5 + lerpT(tl, bl)), R = () => pt(key(i + 1, j, 1), i + 1.5, j + 0.5 + lerpT(tr, br));
    const mid = (tl + tr + br + bl) / 4 > thr;
    switch (cs) {
      case 1: case 14: link(L(), B()); break;
      case 2: case 13: link(B(), R()); break;
      case 3: case 12: link(L(), R()); break;
      case 4: case 11: link(T(), R()); break;
      case 6: case 9: link(T(), B()); break;
      case 7: case 8: link(T(), L()); break;
      case 5: if (mid) { link(L(), T()); link(B(), R()); } else { link(T(), R()); link(L(), B()); } break;
      case 10: if (mid) { link(T(), R()); link(L(), B()); } else { link(T(), L()); link(B(), R()); } break;
    }
  }
  // 把线段连成闭合的圈
  const seen = new Set(), loops = [];
  for (const k0 of nb.keys()) {
    if (seen.has(k0)) continue; const loop = []; let prev = null, k = k0;
    while (k && !seen.has(k)) { seen.add(k); loop.push(pos.get(k)); const n = nb.get(k); const nx = n[0] !== prev ? n[0] : n[1]; prev = k; k = nx; }
    if (loop.length > 6) loops.push(loop);
  }
  const area = (P) => { let s = 0; for (let i = 0; i < P.length; i++) { const [x0, y0] = P[i], [x1, y1] = P[(i + 1) % P.length]; s += x0 * y1 - x1 * y0; } return s / 2; };
  const inside = (p, P) => { let o = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > p[1]) !== (yj > p[1]) && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) o = !o; } return o; };
  const outer = loops.filter((P) => Math.abs(area(P)) > 12 && loops.filter((Q) => Q !== P && inside(P[0], Q)).length % 2 === 0);
  return outer.map((P) => simplify(P, 0.6).map(([x, y]) => [x / W, y / H]));
}
// 道格拉斯-普克简化（闭合折线）
function simplify(P, eps) {
  if (P.length < 8) return P;
  let far = 0, fi = 0; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[0][0], P[i][1] - P[0][1]); if (d > far) { far = d; fi = i; } }
  const open = (Q) => {
    if (Q.length < 3) return Q; const [a, b] = [Q[0], Q[Q.length - 1]], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    let m = 0, mi = 0; for (let i = 1; i < Q.length - 1; i++) { const d = Math.abs((Q[i][0] - a[0]) * dy - (Q[i][1] - a[1]) * dx) / l; if (d > m) { m = d; mi = i; } }
    if (m < eps) return [a, b]; const L = open(Q.slice(0, mi + 1)), R = open(Q.slice(mi)); return L.slice(0, -1).concat(R);
  };
  const A = open(P.slice(0, fi + 1)), B = open(P.slice(fi).concat([P[0]]));
  return A.slice(0, -1).concat(B.slice(0, -1));
}
