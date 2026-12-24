// 每个跨页上写了什么，按读的顺序排成几行字。读屏软件念的、图片版和打印版下面印的都是它。
const flat = (s) => String(s || '').replace(/\s*\n\s*/g, /[\u3040-\u30ff\u4e00-\u9fff]/.test(s) ? '' : ' ').trim();
export function spreadText(B, n) {
  const P = B.pages, en = B.lang === 'en', q = (a) => (en ? a.map((t) => `“${t}”`).join(' ') : a.map((t) => `「${t}」`).join(''));
  const rows = [
    () => [B.cover.script, B.cover.name, flat(B.cover.vol.replace(/\s+/g, ' '))],
    () => [P.intro.title, P.intro.lead, P.intro.note, P.intro.phone && [P.intro.phone.title, P.intro.phone.mark, P.intro.phone.meta].filter(Boolean).join(en ? ' · ' : '，')],
    () => [P.screen.big, P.screen.small, q((P.screen.chat || []).map(([t]) => t)), q(P.screen.bubbles || []), [P.screen.beat, P.screen.stamp].filter(Boolean).join(' · ')],
    () => [P.laugh.sub, P.laugh.small],
    () => [P.photo.sub, ...(P.photo.specs || []).map(([k, v]) => (en ? `${k}: ${v}` : `${k}：${v}`)), P.photo.caption, P.photo.lightbox?.meta],
    () => [P.launch.big, ...(P.launch.slides || []).map(([a, b]) => (b ? `${flat(a)} ${flat(b)}` : a))],
    () => [P.wish.big, P.wish.wished],
    () => [P.finale.kicker, P.finale.big, P.finale.small, P.end.big, P.end.small],
    () => [P.back.text],
  ][n];
  return rows ? rows().map(flat).filter(Boolean) : [];
}
