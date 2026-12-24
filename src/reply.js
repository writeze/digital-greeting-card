// 回信：看完最后一页，收卡的人可以写几句话，做成一张和这本书同一套颜色的明信片，存成图片或直接发给对方。
// 全在对方自己的设备上画，不上传。内容文件里写 reply: false 就没有这个按钮。
import B from '../content/book.js';
import { TH, FONT, motifParts } from './content.js';

const EN = B.lang === 'en', MAX = 160, W = 1500, H = 1000;
const T = EN ? { btn: 'Write back', title: 'Write back', ph: 'A few words for the person who made this…', sign: 'Your name', save: 'Save picture', share: 'Send', copy: 'Copy text', close: 'Close', note: 'The postcard is drawn on this device. Nothing is uploaded.', to: 'To', from: 'From', copied: 'Copied', saved: 'Saved', empty: 'Write a line first', hold: 'If the download does not start, press and hold the picture to save it.' }
  : { btn: '写回信', title: '写回信', ph: '想对做这本书的人说点什么……', sign: '你的名字', save: '存成图片', share: '发给对方', copy: '复制文字', close: '关闭', note: '明信片在你自己的设备上画，不会上传。', to: '给', from: '', copied: '复制好了', saved: '存好了', empty: '先写一句吧', hold: '没开始下载的话，长按上面的图也能保存。' };

const CSS = `
#reply { pointer-events: auto; position: relative; border: 0; border-radius: 99px; padding: 8px 15px; font: 600 13px/1.2 inherit; font-family: inherit; white-space: nowrap; cursor: pointer; background: var(--cloth, #a96878); color: #fffaf0; box-shadow: 0 2px 8px rgba(40,20,5,.25); } #reply::after { content: ''; position: absolute; inset: -7px -4px; } #reply:focus-visible { outline: 2px solid #fffaf0; outline-offset: 2px; }
#replyBox { position: fixed; inset: 0; z-index: 40; display: none; align-items: center; justify-content: center; padding: 16px; background: rgba(40,28,18,.42); overflow: auto; touch-action: auto; }
#replyBox.open { display: flex; }
#replyBox .rb { width: min(560px, 100%); margin: auto; background: #fffdf8; color: #2b2622; border-radius: 18px; padding: 16px; box-shadow: 0 24px 60px rgba(30,15,5,.35); display: grid; gap: 12px; font: 15px/1.6 "PingFang SC", -apple-system, "Microsoft YaHei", "Segoe UI", sans-serif; }
#replyBox .hd { display: flex; justify-content: space-between; align-items: center; } #replyBox h2 { margin: 0; font-size: 17px; }
#replyBox .x { width: 40px; height: 40px; margin: -6px -8px -6px 0; border: 0; border-radius: 50%; background: none; font-size: 22px; color: #6b6259; cursor: pointer; }
#replyBox img { width: 100%; aspect-ratio: 3 / 2; border-radius: 6px; box-shadow: 0 3px 14px rgba(40,20,5,.2); background: #f7f2e8; display: block; -webkit-touch-callout: default; user-select: auto; -webkit-user-select: auto; }
#replyBox textarea, #replyBox input { width: 100%; border: 0; border-radius: 12px; padding: 11px 13px; font: 16px/1.5 inherit; font-family: inherit; color: inherit; background: #f4eee2; outline: none; resize: none; user-select: text; -webkit-user-select: text; } #replyBox textarea:focus-visible, #replyBox input:focus-visible, #replyBox button:focus-visible { box-shadow: 0 0 0 2px var(--cloth); outline: none; }
#replyBox .acts { display: flex; flex-wrap: wrap; gap: 8px; } #replyBox .acts button { flex: 1 1 auto; min-height: 44px; border: 0; border-radius: 12px; padding: 0 14px; font: 600 14px/1 inherit; font-family: inherit; background: #efe6d6; color: #3a2f26; cursor: pointer; } #replyBox .acts .pri { background: var(--cloth); color: #fffaf0; }
#replyBox .nt { font-size: 12px; color: #766b60; margin: 0; min-height: 1.6em; }
@media (max-height: 700px) { #replyBox img { max-height: 34vh; width: auto; margin: 0 auto; } }`;

// 一行放不下就换行：中文按字断，英文按词断，标点不放行首
function wrap(g, text, max) {
  const out = [];
  for (const para of String(text).split('\n')) {
    let line = ''; const words = para.match(/[\u3000-\u9fff\uff00-\uffef]|[^\s\u3000-\u9fff\uff00-\uffef]+\s*|\s+/g) || [''];
    for (const w of words) { if (line && g.measureText(line + w.trimEnd()).width > max && !/^[，。！？、；：）」』…,.!?;:)]/.test(w)) { out.push(line.trimEnd()); line = w.trimStart(); } else line += w; while (g.measureText(line.trimEnd()).width > max * 1.06) { let k = line.length - 1; while (k > 1 && g.measureText(line.slice(0, k)).width > max) k--; out.push(line.slice(0, k)); line = line.slice(k); } }
    out.push(line.trimEnd());
  }
  return out;
}
// 明信片：左边写字，右边是邮票、邮戳和收件人；四周是航空信封的斜条，颜色取自这本书的主题
export function drawPostcard(g, { text, sign, to, date = new Date() }) {
  const M = 34, c1 = TH.cover.cloth, c2 = TH.tabs[1];
  g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, W, H);
  g.save(); g.beginPath(); g.rect(0, 0, W, H); g.rect(M, M, W - M * 2, H - M * 2); g.clip('evenodd'); for (let i = -H; i < W + H; i += 78) { g.fillStyle = ((i + H) / 78) % 2 ? c1 : c2; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 40, 0); g.lineTo(i + 40 - H, H); g.lineTo(i - H, H); g.fill(); } g.restore();
  g.strokeStyle = 'rgba(80,60,40,.28)'; g.lineWidth = 2; g.beginPath(); g.moveTo(960, 120); g.lineTo(960, H - 120); g.stroke();
  // 正文：字多就小一点，正好放进左边
  let size = 58, lines; do { g.font = `400 ${size}px ${FONT.hand}`; lines = wrap(g, text, 780); size -= 3; } while (lines.length * size * 1.62 > 700 && size > 24); size += 3;
  g.fillStyle = '#2f2823'; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; const lh = size * 1.62; let y = Math.max(150 + size, 150 + size + (620 - lines.length * lh) * 0.35);
  for (const l of lines) { g.fillText(l, 118, y); y += lh; }
  if (sign) { g.textAlign = 'right'; g.font = `400 46px ${FONT.hand}`; g.fillText('— ' + sign, 890, H - 112); }
  // 邮票
  g.save(); g.translate(1200, 112); const sw = 190, sh = 226; g.fillStyle = '#fffdf8'; g.shadowColor = 'rgba(60,35,20,.28)'; g.shadowBlur = 12; g.shadowOffsetY = 4; g.fillRect(0, 0, sw, sh); g.shadowColor = 'transparent';
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i <= 11; i++) for (const yy of [0, sh]) { g.beginPath(); g.arc(i * sw / 11, yy, 5.4, 0, 7); g.fill(); } for (let i = 0; i <= 13; i++) for (const x of [0, sw]) { g.beginPath(); g.arc(x, i * sh / 13, 5.4, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#fbf6ea'; g.fillRect(-8, -8, sw + 16, sh + 16); g.globalCompositeOperation = 'source-over';
  g.fillStyle = c1; g.fillRect(16, 16, sw - 32, sh - 32); g.translate(sw / 2, sh / 2 - 8); const mo = motifParts(TH.motif, 104, TH.motifColor || '#ffd36a') || motifParts('spark', 104, '#ffd36a'); g.fillStyle = 'rgba(255,253,245,.92)'; g.beginPath(); g.arc(0, 0, 64, 0, 7); g.fill(); for (const [p, c] of mo) { g.fillStyle = c; g.fill(p); }
  g.fillStyle = '#fff6e0'; g.font = `600 22px ${FONT.serifEn}`; g.textAlign = 'center'; g.fillText('VOL. 1', 0, 92); g.restore();
  // 邮戳：今天的日期
  g.save(); g.translate(1146, 256); g.rotate(-0.2); g.globalAlpha = 0.62; g.strokeStyle = g.fillStyle = '#3b5a78'; g.lineWidth = 4; for (const r of [84, 62]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }
  g.textAlign = 'center'; g.font = `700 32px ${FONT.serifEn}`; g.fillText(String(date.getFullYear()), 0, 2); g.font = `600 24px ${FONT.serifEn}`; g.fillText(`${date.getMonth() + 1}.${date.getDate()}`, 0, 32);
  for (let i = 0; i < 4; i++) { g.beginPath(); for (let k = 0; k <= 30; k++) { const x = 92 + k * 6, yy = -32 + i * 22 + Math.sin(k * 0.7) * 5; g[k ? 'lineTo' : 'moveTo'](x, yy); } g.stroke(); } g.restore();
  // 收件人
  g.fillStyle = '#2f2823'; g.textAlign = 'left'; g.font = `600 30px ${FONT.serifEn}`; g.fillStyle = 'rgba(47,40,35,.6)'; g.fillText(T.to, 1010, 560); g.fillStyle = '#2f2823'; let ns = 60; do { g.font = `400 ${ns}px ${FONT.hand}`; ns -= 4; } while (g.measureText(to).width > 380 && ns > 22); g.fillText(to, 1066, 566);
  g.strokeStyle = 'rgba(80,60,40,.35)'; g.lineWidth = 2; for (const yy of [588, 668, 748]) { g.beginPath(); g.moveTo(1010, yy); g.lineTo(1420, yy); g.stroke(); }
  g.fillStyle = 'rgba(47,40,35,.62)'; let bs = 30; do { g.font = `400 ${bs}px ${FONT.serif}`; bs -= 2; } while (g.measureText(B.bookName).width > 400 && bs > 16); g.fillText(B.bookName, 1010, 650);
}

// 在 host 里放一个按钮；返回 { btn, open, isOpen }
export function setupReply(host, { className = '', onToggle = () => {} } = {}) {
  if (B.reply === false || !host) return null;
  document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
  const btn = Object.assign(document.createElement('button'), { id: 'reply', type: 'button', textContent: T.btn, className }); host.append(btn);
  const box = document.createElement('div'); box.id = 'replyBox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', T.title);
  box.innerHTML = `<div class="rb"><div class="hd"><h2>${T.title}</h2><button type="button" class="x" aria-label="${T.close}">×</button></div><img alt=""><textarea rows="3" maxlength="${MAX}" placeholder="${T.ph}" aria-label="${T.title}"></textarea><input type="text" maxlength="20" placeholder="${T.sign}" aria-label="${T.sign}"><div class="acts"><button type="button" class="pri" data-a="share">${T.share}</button><button type="button" class="pri" data-a="save">${T.save}</button><button type="button" data-a="copy">${T.copy}</button></div><p class="nt" role="status">${T.note}</p></div>`;
  document.body.append(box);
  const $ = (s) => box.querySelector(s), ta = $('textarea'), nm = $('input'), img = $('img'), nt = $('.nt'), cv = Object.assign(document.createElement('canvas'), { width: W, height: H });
  const to = B.people?.from || (EN ? 'you' : '你'); let t = 0, last = null;
  const paint = () => { drawPostcard(cv.getContext('2d'), { text: ta.value || T.ph, sign: nm.value.trim(), to }); img.src = cv.toDataURL('image/jpeg', 0.9); img.alt = ta.value; };
  const queue = () => { clearTimeout(t); t = setTimeout(paint, 120); };
  const file = () => new Promise((res) => cv.toBlob((b) => res(new File([b], EN ? 'reply.png' : '回信.png', { type: 'image/png' })), 'image/png'));
  const canShare = (() => { try { return !!navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] }); } catch (e) { return false; } })();
  $('[data-a="share"]').hidden = !canShare; if (!canShare) $('[data-a="share"]').style.display = 'none'; else $('[data-a="save"]').classList.remove('pri');
  const open = () => { last = document.activeElement; box.classList.add('open'); nt.textContent = T.note; paint(); onToggle(true); if (!matchMedia('(pointer: coarse)').matches) ta.focus(); };
  const close = () => { box.classList.remove('open'); onToggle(false); last?.focus?.(); };
  btn.onclick = open; $('.x').onclick = close; ta.oninput = nm.oninput = queue;
  for (const k of ['wheel', 'touchstart', 'touchmove']) box.addEventListener(k, (e) => e.stopPropagation(), { passive: true }); // 别让书把滚动截走
  box.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (e.target === box) close(); });
  box.addEventListener('keydown', (e) => { // 书的快捷键在这里不起作用；Tab 只在这个框里转
    e.stopPropagation(); if (e.key === 'Escape') return close(); if (e.key !== 'Tab') return;
    const f = [...box.querySelectorAll('button, textarea, input')].filter((x) => x.offsetParent), a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });
  $('.acts').onclick = async (e) => {
    const a = e.target.dataset?.a; if (!a) return; if (!ta.value.trim()) { nt.textContent = T.empty; return ta.focus(); }
    clearTimeout(t); paint(); const f = await file();
    if (a === 'share') { try { await navigator.share({ files: [f] }); } catch (err) { /* 对方取消了 */ } }
    if (a === 'save') { const l = document.createElement('a'); l.href = URL.createObjectURL(f); l.download = f.name; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 4000); nt.textContent = T.hold; }
    if (a === 'copy') { const s = ta.value.trim() + (nm.value.trim() ? `\n— ${nm.value.trim()}` : ''); try { await navigator.clipboard.writeText(s); nt.textContent = T.copied; } catch (err) { ta.select(); document.execCommand('copy'); nt.textContent = T.copied; } }
  };
  return { btn, open, close, isOpen: () => box.classList.contains('open') };
}
