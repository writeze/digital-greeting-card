// Zero-dependency ISO/IEC 18004 QR Code encoder (Byte mode, Error Correction L, Versions 1..20).
// Works completely offline in browsers and Node.js; renders crisp SVG or Canvas QR codes.

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
{
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
}

function gfMul(a, b) {
  return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGenerator(ecLen) {
  let poly = [1];
  for (let i = 0; i < ecLen; i++) {
    const next = new Array(poly.length + 1).fill(0);
    const root = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], root);
    }
    poly = next;
  }
  return poly;
}

function rsEncode(data, ecLen) {
  const gen = rsGenerator(ecLen);
  const rem = new Uint8Array(ecLen);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ rem[0];
    for (let j = 0; j < ecLen - 1; j++) rem[j] = rem[j + 1] ^ gfMul(gen[j + 1], factor);
    rem[ecLen - 1] = gfMul(gen[ecLen], factor);
  }
  return rem;
}

// Version 1..20 EC Level L: [totalCodewords, ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data]
const VER_L = [
  null,
  [26, 7, 1, 19, 0, 0],
  [44, 10, 1, 34, 0, 0],
  [70, 15, 1, 55, 0, 0],
  [100, 20, 1, 80, 0, 0],
  [134, 26, 1, 108, 0, 0],
  [172, 18, 2, 68, 0, 0],
  [196, 20, 2, 78, 0, 0],
  [242, 24, 2, 97, 0, 0],
  [292, 30, 2, 116, 0, 0],
  [346, 18, 2, 68, 2, 69],
  [404, 20, 4, 81, 0, 0],
  [466, 24, 2, 92, 2, 93],
  [532, 26, 4, 107, 0, 0],
  [581, 30, 3, 115, 1, 116],
  [655, 22, 5, 87, 1, 88],
  [733, 24, 5, 98, 1, 99],
  [815, 28, 1, 107, 5, 108],
  [901, 30, 5, 120, 1, 121],
  [991, 28, 3, 113, 4, 114],
  [1085, 28, 3, 107, 5, 108],
];

const ALIGN_POS = [
  null,
  [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34],
  [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50],
  [6, 30, 54], [6, 32, 58], [6, 34, 62], [6, 26, 46, 66],
  [6, 26, 48, 70], [6, 26, 50, 74], [6, 30, 54, 78],
  [6, 30, 56, 82], [6, 30, 58, 86], [6, 34, 62, 90],
];

function bchFormat(ecMask5) {
  let d = ecMask5 << 10;
  for (let i = 4; i >= 0; i--) if ((d >> (i + 10)) & 1) d ^= 0x537 << i;
  return ((ecMask5 << 10) | d) ^ 0x5412;
}

function bchVersion(ver) {
  let d = ver << 12;
  for (let i = 5; i >= 0; i--) if ((d >> (i + 12)) & 1) d ^= 0x1f25 << i;
  return (ver << 12) | d;
}

function chooseVersion(byteLen) {
  for (let v = 1; v < VER_L.length; v++) {
    const [, , g1b, g1d, g2b, g2d] = VER_L[v];
    const dataCap = g1b * g1d + g2b * g2d;
    const countBits = v < 10 ? 8 : 16;
    const totalBits = 4 + countBits + byteLen * 8;
    if (totalBits <= dataCap * 8) return v;
  }
  return -1;
}

function buildCodewords(bytes, ver) {
  const [, ecPerBlock, g1b, g1d, g2b, g2d] = VER_L[ver];
  const dataCap = g1b * g1d + g2b * g2d;
  const bits = [];
  const pushBits = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >> i) & 1); };
  pushBits(0b0100, 4); // Byte mode
  pushBits(bytes.length, ver < 10 ? 8 : 16);
  for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);
  const term = Math.min(4, dataCap * 8 - bits.length);
  for (let i = 0; i < term; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const data = new Uint8Array(dataCap);
  let idx = 0;
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
    data[idx++] = b;
  }
  const pad = [0xec, 0x11];
  for (let p = 0; idx < dataCap; p++) data[idx++] = pad[p & 1];

  const dataBlocks = [];
  const ecBlocks = [];
  let off = 0;
  for (let i = 0; i < g1b; i++) {
    const blk = data.subarray(off, off + g1d);
    off += g1d;
    dataBlocks.push(blk);
    ecBlocks.push(rsEncode(blk, ecPerBlock));
  }
  for (let i = 0; i < g2b; i++) {
    const blk = data.subarray(off, off + g2d);
    off += g2d;
    dataBlocks.push(blk);
    ecBlocks.push(rsEncode(blk, ecPerBlock));
  }

  const out = [];
  const maxD = Math.max(g1d, g2d);
  for (let i = 0; i < maxD; i++) {
    for (let b = 0; b < dataBlocks.length; b++) if (i < dataBlocks[b].length) out.push(dataBlocks[b][i]);
  }
  for (let i = 0; i < ecPerBlock; i++) {
    for (let b = 0; b < ecBlocks.length; b++) out.push(ecBlocks[b][i]);
  }
  return out;
}

const MASKS = [
  (r, c) => ((r + c) & 1) === 0,
  (r) => (r & 1) === 0,
  (_, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (((r >> 1) + Math.floor(c / 3)) & 1) === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => ((((r * c) % 2) + ((r * c) % 3)) & 1) === 0,
  (r, c) => ((((r + c) % 2) + ((r * c) % 3)) & 1) === 0,
];

function penalty(grid, size) {
  let score = 0;
  for (let r = 0; r < size; r++) {
    let run = 1;
    for (let c = 1; c < size; c++) {
      if (grid[r * size + c] === grid[r * size + c - 1]) run++;
      else { if (run >= 5) score += 3 + (run - 5); run = 1; }
    }
    if (run >= 5) score += 3 + (run - 5);
  }
  for (let c = 0; c < size; c++) {
    let run = 1;
    for (let r = 1; r < size; r++) {
      if (grid[r * size + c] === grid[(r - 1) * size + c]) run++;
      else { if (run >= 5) score += 3 + (run - 5); run = 1; }
    }
    if (run >= 5) score += 3 + (run - 5);
  }
  let dark = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const v = grid[r * size + c];
      if (v) dark++;
      if (r + 1 < size && c + 1 < size) {
        if (v === grid[r * size + c + 1] && v === grid[(r + 1) * size + c] && v === grid[(r + 1) * size + c + 1]) score += 3;
      }
    }
  }
  const pct = Math.abs((dark * 100) / (size * size) - 50);
  score += Math.floor(pct / 5) * 10;
  return score;
}

function makeMatrix(ver, codewords, maskId) {
  const size = ver * 4 + 17;
  const grid = new Uint8Array(size * size);
  const func = new Uint8Array(size * size);
  const setFn = (r, c, v) => {
    if (r < 0 || c < 0 || r >= size || c >= size) return;
    grid[r * size + c] = v ? 1 : 0;
    func[r * size + c] = 1;
  };

  const finder = (r0, c0) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const a = Math.max(Math.abs(dr - 3), Math.abs(dc - 3));
        setFn(r0 + dr, c0 + dc, a !== 2 && a !== 4);
      }
    }
  };
  finder(0, 0);
  finder(0, size - 7);
  finder(size - 7, 0);

  for (let i = 8; i < size - 8; i++) {
    setFn(6, i, (i & 1) === 0);
    setFn(i, 6, (i & 1) === 0);
  }

  const pos = ALIGN_POS[ver];
  const lastPos = pos.length - 1;
  for (let i = 0; i < pos.length; i++) {
    for (let j = 0; j < pos.length; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === lastPos) || (i === lastPos && j === 0)) continue;
      const r = pos[i], c = pos[j];
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          setFn(r + dr, c + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
        }
      }
    }
  }

  // Reserve format info + dark module (never overwrite timing patterns at row/col 6)
  setFn(size - 8, 8, 1);
  for (let i = 0; i < 9; i++) {
    if (i !== 6) { setFn(8, i, 0); setFn(i, 8, 0); }
  }
  for (let i = 0; i < 8; i++) { setFn(8, size - 1 - i, 0); setFn(size - 1 - i, 8, 0); }

  if (ver >= 7) {
    const vb = bchVersion(ver);
    for (let i = 0; i < 18; i++) {
      const bit = (vb >> i) & 1;
      const a = Math.floor(i / 3), b = size - 11 + (i % 3);
      setFn(a, b, bit);
      setFn(b, a, bit);
    }
  }

  // Place data bits in zigzag
  const maskFn = MASKS[maskId];
  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    const upward = (((size - 1 - right) >> 1) & 1) === 0;
    for (let k = 0; k < size; k++) {
      const r = upward ? size - 1 - k : k;
      for (let dx = 0; dx < 2; dx++) {
        const c = right - dx;
        if (func[r * size + c]) continue;
        let bit = 0;
        if (bitIdx < totalBits) {
          bit = (codewords[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
          bitIdx++;
        }
        grid[r * size + c] = bit ^ (maskFn(r, c) ? 1 : 0);
      }
    }
  }

  // Write format info (EC L = 01; bit 14 is MSB, bit 0 is LSB per ISO/IEC 18004 Fig. 25)
  const fmt = bchFormat((0b01 << 3) | maskId);
  for (let i = 0; i <= 5; i++) setFn(8, i, (fmt >> (14 - i)) & 1);
  setFn(8, 7, (fmt >> 8) & 1);
  setFn(8, 8, (fmt >> 7) & 1);
  setFn(7, 8, (fmt >> 6) & 1);
  for (let i = 0; i <= 5; i++) setFn(5 - i, 8, (fmt >> (5 - i)) & 1);
  for (let i = 0; i <= 6; i++) setFn(size - 1 - i, 8, (fmt >> (14 - i)) & 1);
  for (let i = 0; i <= 7; i++) setFn(8, size - 8 + i, (fmt >> (7 - i)) & 1);
  setFn(size - 8, 8, 1);

  return { size, grid };
}

export function encodeQR(text) {
  const bytes = new TextEncoder().encode(String(text || ''));
  const ver = chooseVersion(bytes.length);
  if (ver < 0) return null;
  const codewords = buildCodewords(bytes, ver);
  let best = null;
  let bestScore = Infinity;
  for (let m = 0; m < 8; m++) {
    const mat = makeMatrix(ver, codewords, m);
    const sc = penalty(mat.grid, mat.size);
    if (sc < bestScore) { bestScore = sc; best = mat; }
  }
  return { version: ver, size: best.size, grid: best.grid };
}

export function qrToSvg(text, { margin = 3, dark = '#1d1d1f', light = '#ffffff' } = {}) {
  const qr = encodeQR(text);
  if (!qr) return null;
  const { size, grid } = qr;
  const full = size + margin * 2;
  let path = '';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r * size + c]) path += `M${c + margin},${r + margin}h1v1h-1z`;
    }
  }
  return {
    ...qr,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${full} ${full}" shape-rendering="crispEdges"><rect width="${full}" height="${full}" fill="${light}"/><path d="${path}" fill="${dark}"/></svg>`,
  };
}
