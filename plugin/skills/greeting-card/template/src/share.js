// 分享链接：把工坊里改过的东西放进网址 # 后面。# 后面的内容不会发给任何服务器。
//   #z=…  压缩过的（现在用这个，二维码能小很多）
//   #e=…  用暗号加密过的：没有暗号，谁也看不到里面写了什么
//   #c=…  1.x 的旧格式，照样认
// 浏览器和 Node 18+ 都能用。
const enc = new TextEncoder(), dec = new TextDecoder();
export function toB64(bytes) { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s); }
export function fromB64(b64) { const s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < a.length; i++) a[i] = s.charCodeAt(i); return a; }
const toUrl = (bytes) => toB64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromUrl = (s) => { const b = s.replace(/-/g, '+').replace(/_/g, '/'); return fromB64(b + '='.repeat((4 - b.length % 4) % 4)); };

const pipe = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
const canZip = () => { try { new CompressionStream('deflate-raw'); return true; } catch (e) { return false; } };
// 解开以后最多这么大：压缩包可以很小、解开却很大，别让一个链接把手机撑爆
const MAX = 2e6;
async function unzip(bytes) {
  const rd = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; n += value.length; if (n > MAX) { rd.cancel(); throw new Error('too large'); } parts.push(value); }
  const out = new Uint8Array(n); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; } return out;
}

// ---------------------------------------------------------------- 加密：暗号 → PBKDF2 → AES-GCM
// 暗号太短会被人一个个试出来，所以这里故意算得慢一点。改这个数字，旧链接就打不开了
const ROUNDS = 310000;
// 全角字母数字、大小写、前后空格不同，都算同一个暗号，免得对方手机输入法一换就打不开
export const cleanPass = (s) => String(s || '').normalize('NFKC').trim().toLowerCase();
async function keyOf(pass, salt) {
  const raw = await crypto.subtle.importKey('raw', enc.encode(cleanPass(pass)), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ROUNDS }, raw, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
export async function seal(bytes, pass) { // 盐 16 + iv 12 + 密文
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyOf(pass, salt), bytes)), out = new Uint8Array(28 + c.length);
  out.set(salt); out.set(iv, 16); out.set(c, 28); return out;
}
// 暗号不对或内容被改过：返回 null
export async function unseal(bytes, pass) {
  try { return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.subarray(16, 28) }, await keyOf(pass, bytes.subarray(0, 16)), bytes.subarray(28))); } catch (e) { return null; }
}

// ---------------------------------------------------------------- 链接
// lock：{ pass, hint }。提示和拆封时间放在密文外面，输暗号之前就要用
export async function encodeShare(cfg, lock = {}) {
  const json = enc.encode(JSON.stringify(cfg)), zip = canZip();
  if (lock.pass && cleanPass(lock.pass)) {
    const body = zip ? await pipe(json, new CompressionStream('deflate-raw')) : json;
    const head = { h: String(lock.hint || '').slice(0, 80) || undefined, t: cfg.seal?.openAt, z: zip ? 1 : 0 };
    return `e=${toUrl(enc.encode(JSON.stringify(head)))}.${toUrl(await seal(body, lock.pass))}`;
  }
  return zip ? 'z=' + toUrl(await pipe(json, new CompressionStream('deflate-raw'))) : 'c=' + toUrl(json);
}

// 返回 null（没有）、{ cfg }、{ broken: true }（链接不全），或者 { locked: true, hint, openAt, open(暗号) → cfg | null }
export async function readShare(hash) {
  const m = /(?:^|[#&])([cze])=([A-Za-z0-9_.-]+)/.exec(hash || ''); if (!m) return null;
  const [, kind, body] = m, parse = (b) => { const v = JSON.parse(dec.decode(b)); if (!v || typeof v !== 'object') throw new Error('not a card'); return v; };
  try {
    if (kind === 'c') return { cfg: parse(fromUrl(body)) };
    if (kind === 'z') return { cfg: parse(await unzip(fromUrl(body))) };
    const [a, b] = body.split('.'), head = parse(fromUrl(a)), data = fromUrl(b);
    if (data.length < 45) throw new Error('cut');
    return { locked: true, hint: typeof head.h === 'string' ? head.h : '', openAt: head.t, open: async (pass) => { const d = await unseal(data, pass); return d && parse(head.z ? await unzip(d) : d); } };
  } catch (e) { return { broken: true }; }
}
