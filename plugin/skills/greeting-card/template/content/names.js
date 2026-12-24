// 换名字。内容文件的 people 里写着书里两个人叫什么；封面名字一换，书名、标签页标题、祝福、封底、条形码里的名字一起换。
// 工坊、分享链接和导出的 my-book.js 都用它。自己写的内容没有 people 也没关系，那就只换封面。

// 内容里有函数（比如笑声计数），不能用 structuredClone
export function clone(v) {
  if (v === null || typeof v !== 'object') return v;
  if (Array.isArray(v)) return v.map(clone);
  const o = {}; for (const k of Object.keys(v)) o[k] = clone(v[k]); return o;
}

// 「给小满」「For Maya」→ 名字本身
const bare = (s) => String(s || '').trim().replace(/^给\s*|^(?:to|for|dear)\s+/i, '').replace(/[\s,，.。!！:：]+$/, '');

// book 会被直接改动。coverName 是封面上那行字，fromName 是送卡的人；没填送卡的人就不提是谁做的，不留演示里的名字
export function rename(book, coverName, fromName) {
  const p = book.people; if (!p) return book;
  const to = bare(coverName) || p.to, from = String(fromName || '').trim();
  if (to === p.to && !from) return book;
  const map = { [p.to]: to, [p.from]: from }; if (p.code) map[p.code] = to === p.to ? p.code : to.toUpperCase();
  const any = new RegExp(Object.keys(map).filter(Boolean).map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
  const sign = (s) => (from && !p.from ? s.replace(`做给${to}`, `${from}做给${to}`) : s); // 示例里没写送卡的人：填了就加在「做给」前面
  const fix = (s) => sign((from || !p.from ? s : s.replace(` by ${p.from}`, '')).replace(any, (m) => map[m]));
  const walk = (o) => { for (const k of Object.keys(o)) { if (k === 'assets' || k === 'people') continue; const v = o[k]; if (typeof v === 'string') o[k] = fix(v); else if (v && typeof v === 'object') walk(v); } };
  walk(book); Object.assign(p, { to, from, ...(p.code && { code: map[p.code] }) }); return book; // 回信写给谁，也看这里
}
