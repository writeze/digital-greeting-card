// 拆封：书打开之前的那个信封。到点才能拆（倒数），或者要输暗号，或者两样都要。
// 倒数看的是对方设备的时间，只是仪式感；真要保密用暗号，内容是加密过的（见 share.js）。
import THEMES from '../themes/index.js';
import { DESKS } from '../themes/desks.js';
import { openTime } from './share-time.js';

const CSS = `
#gate { position: fixed; inset: 0; z-index: 60; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 24px max(20px, env(safe-area-inset-left)) calc(24px + env(safe-area-inset-bottom)); overflow: auto; text-align: center;
  background: radial-gradient(120% 90% at 50% 30%, var(--g0), var(--g1)); color: var(--gi); font: 15px/1.6 "PingFang SC", -apple-system, "Microsoft YaHei", "Segoe UI", Roboto, sans-serif; touch-action: manipulation; transition: opacity .6s ease; }
#gate.bye { opacity: 0; pointer-events: none; }
#gate .env { position: relative; width: min(300px, 74vw); aspect-ratio: 300 / 196; margin-bottom: 14px; perspective: 900px; filter: drop-shadow(0 14px 22px rgba(30,15,5,.28)); flex: none; }
#gate .env > * { position: absolute; }
#gate .bag, #gate .fold { inset: 0; width: 100%; height: 100%; }
#gate .paper { left: 7%; right: 7%; top: 8%; bottom: 8%; border-radius: 4px; background: #fffdf7; color: #4a3b30; display: grid; place-items: center; padding: 6% 8% 30%; font: 600 clamp(15px, 4.6vw, 20px)/1.4 "Songti SC", "STSong", Georgia, serif; transition: transform .8s .55s cubic-bezier(.2,.9,.3,1.1); overflow: hidden; overflow-wrap: anywhere; }
#gate .flap { left: 0; top: 0; width: 100%; height: 100%; transform-origin: 50% 0; transition: transform .6s .28s cubic-bezier(.5,0,.3,1); backface-visibility: visible; }
#gate .wax { left: 50%; top: 53%; width: 23%; aspect-ratio: 1; margin: -11.5% 0 0 -11.5%; }
#gate .wax svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; transition: transform .55s cubic-bezier(.4,0,.7,.4), opacity .5s .15s; }
#gate .wax svg:first-child { clip-path: polygon(0 0, 52% 0, 44% 28%, 57% 52%, 43% 76%, 50% 100%, 0 100%); } #gate .wax svg:last-child { clip-path: polygon(52% 0, 100% 0, 100% 100%, 50% 100%, 43% 76%, 57% 52%, 44% 28%); }
#gate.open .wax svg:first-child { transform: translate(-70%, 90%) rotate(-38deg); opacity: 0; } #gate.open .wax svg:last-child { transform: translate(70%, 100%) rotate(34deg); opacity: 0; }
#gate.open .flap { transform: rotateX(178deg); z-index: 0; } #gate.open .paper { transform: translateY(-46%); }
#gate h1 { margin: 0; font: 600 clamp(20px, 5.6vw, 26px)/1.35 "Songti SC", "STSong", "Noto Serif CJK SC", Georgia, serif; max-width: 20em; text-wrap: balance; }
#gate p { margin: 0; max-width: 30em; color: var(--gm); font-size: 14px; }
#gate .clock { display: flex; gap: 8px; font-variant-numeric: tabular-nums; }
#gate .clock span { min-width: 58px; padding: 8px 6px 7px; border-radius: 10px; background: rgba(255,253,247,.9); color: #4a3b30; font-size: 11px; line-height: 1.3; box-shadow: 0 2px 6px rgba(40,20,8,.14); } #gate .clock b { display: block; font: 600 25px/1.15 Georgia, "Songti SC", serif; }
#gate form { display: flex; gap: 8px; width: min(330px, 100%); } #gate form.no { animation: gt-no .4s; }
#gate input { flex: 1; min-width: 0; height: 46px; border: 0; border-radius: 12px; padding: 0 14px; font: 16px/1 inherit; font-family: inherit; color: #3a2d24; background: #fffdf7; box-shadow: inset 0 0 0 1px rgba(80,50,25,.25); outline: none; } #gate input:focus-visible { box-shadow: inset 0 0 0 2px var(--gr); }
#gate button, #gate .lnk { font: 600 15px/1 inherit; font-family: inherit; cursor: pointer; border: 0; border-radius: 12px; }
#gate .go { height: 46px; padding: 0 20px; color: #fffaf0; background: var(--gs); } #gate .go:disabled { opacity: .6; cursor: default; } #gate .go:focus-visible, #gate .lnk:focus-visible { outline: 2px solid var(--gi); outline-offset: 2px; }
#gate .lnk { min-height: 40px; padding: 0 14px; background: rgba(255,253,247,.2); color: var(--gi); font-weight: 500; font-size: 13px; display: inline-flex; align-items: center; text-decoration: none; }
#gate .err { min-height: 22px; color: var(--gi); font-weight: 600; }
@keyframes gt-no { 20%, 60% { transform: translateX(-7px); } 40%, 80% { transform: translateX(7px); } }
@media (prefers-reduced-motion: reduce) { #gate, #gate * { transition-duration: .01s !important; transition-delay: 0s !important; animation: none !important; } }
@media (max-height: 520px) { #gate { gap: 8px; justify-content: safe center; } #gate .env { width: 170px; margin-bottom: 2px; } }`;

const WORDS = {
  zh: { wait: '还没到拆封的时候', soon: (s) => `${s} 拆封`, stay: '到点会自己打开。现在可以先关掉，到时候再点开这个链接。', d: '天', h: '时', m: '分', s: '秒', cal: '加到日历', calT: '拆开一本小书',
    ask: '这本书上了锁', tell: '输入寄信的人告诉你的暗号。', hint: (h) => `提示：${h}`, ph: '暗号', go: '拆开', busy: '在拆…', no: '不对，再想想。', ready: '可以拆了', tap: '点一下，拆开它。', paper: '给你的', skip: '跳过（只有工坊里有）',
    bad: '这个链接不完整', badTell: '可能复制的时候少了一截，或者被聊天软件截断了。请对方重新发一次。', demo: '先看示例书' },
  en: { wait: 'Not time to open it yet', soon: (s) => `Opens ${s}`, stay: 'It opens by itself when the time comes. You can close this and come back to the same link.', d: 'days', h: 'hrs', m: 'min', s: 'sec', cal: 'Add to calendar', calT: 'Open a little book',
    ask: 'This book is locked', tell: 'Enter the passphrase from the person who sent it.', hint: (h) => `Hint: ${h}`, ph: 'Passphrase', go: 'Open', busy: 'Opening…', no: 'Not quite. Try again.', ready: 'Ready to open', tap: 'Tap to open it.', paper: 'For you', skip: 'Skip (studio only)',
    bad: 'This link is incomplete', badTell: 'Part of it was probably cut off when it was copied. Ask the sender for it again.', demo: 'See the sample book' },
};
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter((k) => k != null)); return e; };
const pad = (n) => String(n).padStart(2, '0');

// 信封、封蜡都是现画的 SVG；蜡印里是一只像素 Clawd
const BAG = '<svg class="bag" viewBox="0 0 300 196" aria-hidden="true"><rect width="300" height="196" rx="7" fill="#e6d5b9"/></svg>';
const FOLD = '<svg class="fold" viewBox="0 0 300 196" aria-hidden="true"><path d="M0 6 138 112Q150 121 162 112L300 6V189a7 7 0 0 1-7 7H7a7 7 0 0 1-7-7Z" fill="#f6ead3"/><path d="M3 193 132 98M297 193 168 98" stroke="#c9b28c" stroke-width="1.4" fill="none"/></svg>';
const FLAP = '<svg class="flap" viewBox="0 0 300 196" aria-hidden="true"><path d="M5 0H295Q301 2 297 7L163 113Q150 123 137 113L3 7Q-1 2 5 0Z" fill="#fbf2df" stroke="#d3bf9b" stroke-width="1.2"/></svg>';
const waxSvg = (c) => { let p = ''; for (let i = 0; i <= 72; i++) { const a = i * Math.PI / 36, r = 45 + Math.sin(a * 5 + 1) * 2.2 + Math.sin(a * 8) * 1.4; p += (i ? 'L' : 'M') + (50 + Math.cos(a) * r).toFixed(1) + ' ' + (50 + Math.sin(a) * r).toFixed(1); }
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${p}Z" fill="${c}"/><path d="${p}Z" fill="rgba(255,255,255,.14)" transform="translate(5 4) scale(.9)"/><circle cx="50" cy="50" r="32" fill="${c}" stroke="rgba(0,0,0,.2)" stroke-width="2"/><path transform="translate(26 34) scale(2.67 3.1)" fill="rgba(255,240,225,.82)" fill-rule="evenodd" d="M3 0H15V4H17V6H15V8H14V10H13V8H12V10H11V8H7V10H6V8H5V10H4V8H3V6H1V4H3ZM5 2V4H6V2ZM12 2V4H13V2Z"/></svg>`; };

function build({ en, theme, name }) {
  const W = en ? WORDS.en : WORDS.zh, T = THEMES[theme] || THEMES.winter, D = DESKS[T.desk] || DESKS.oak;
  if (!document.getElementById('gate-css')) document.head.append(el('style', { id: 'gate-css', textContent: CSS }));
  document.getElementById('gate')?.remove();
  const g = el('div', { id: 'gate' }), env = el('div', { className: 'env' }), wax = el('div', { className: 'wax' }), paper = el('div', { className: 'paper', textContent: name || W.paper });
  g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true'); g.setAttribute('aria-labelledby', 'gateT'); g.lang = en ? 'en' : 'zh-CN';
  for (const [k, v] of Object.entries({ g0: D.a, g1: D.far, gi: D.ink, gm: D.mute, gr: D.red, gs: T.cover.cloth })) g.style.setProperty('--' + k, v);
  const red = theme === 'newyear' ? '#c08a2c' : '#a92a2a'; // 新年信封是红的，蜡用金色
  wax.innerHTML = waxSvg(red) + waxSvg(red);
  env.innerHTML = BAG; env.append(paper); env.insertAdjacentHTML('beforeend', FOLD + FLAP); env.append(wax);
  const title = el('h1', { id: 'gateT' }), sub = el('p'), body = el('div', { style: 'display:contents' });
  g.append(env, title, sub, body); document.body.append(g);
  return { g, W, title, sub, body, en,
    // 蜡裂开、信封打开，再淡出。返回的 Promise 在开始淡出时完成，书就在后面接着装订
    async leave() { body.replaceChildren(); g.classList.add('open'); const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; await new Promise((r) => setTimeout(r, calm ? 60 : 1350)); g.classList.add('bye'); setTimeout(() => g.remove(), 700); } };
}

const icsOf = (t, W) => { const f = (ms) => new Date(ms).toISOString().replace(/[-:]|\.\d+/g, ''), url = /^https?:/.test(location.href) ? location.href : '';
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//digital-greeting-card//ZH', 'BEGIN:VEVENT', `UID:${t}@digital-greeting-card`, `DTSTAMP:${f(Date.now())}`, `DTSTART:${f(t)}`, `DTEND:${f(t + 18e5)}`, `SUMMARY:${W.calT}`, url && `URL:${url}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${W.calT}`, 'TRIGGER:PT0S', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).join('\r\n'); };

async function countdown(ui, t, preview) {
  const { W, title, sub, body, en } = ui;
  if (!preview && t <= Date.now()) return;
  const when = new Date(t).toLocaleString(en ? 'en' : 'zh-CN', { month: 'long', day: 'numeric', weekday: 'long', hour: '2-digit', minute: '2-digit', hour12: false, ...(new Date(t).getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}) });
  title.textContent = W.wait; sub.textContent = W.soon(when);
  const cell = {}, clock = el('div', { className: 'clock' }, ...['d', 'h', 'm', 's'].map((k) => el('span', {}, cell[k] = el('b', { textContent: '0' }), W[k]))); clock.setAttribute('role', 'timer');
  const cal = el('a', { className: 'lnk', textContent: W.cal, download: 'open-the-book.ics', href: URL.createObjectURL(new Blob([icsOf(t, W)], { type: 'text/calendar' })) });
  await new Promise((done) => {
    body.replaceChildren(clock, el('p', { textContent: W.stay }), cal);
    if (preview) body.append(el('button', { type: 'button', className: 'lnk', textContent: W.skip, onclick: () => { clearInterval(iv); done(); } }));
    const tick = () => { const s = Math.max(0, Math.ceil((t - Date.now()) / 1000)); cell.d.textContent = Math.floor(s / 86400); cell.h.textContent = pad(Math.floor(s / 3600) % 24); cell.m.textContent = pad(Math.floor(s / 60) % 60); cell.s.textContent = pad(s % 60); if (!s) { clearInterval(iv); done(); } };
    const iv = setInterval(tick, 500); tick();
  });
}
function passphrase(ui, hint, open, preview) {
  const { W, title, sub, body } = ui; title.textContent = W.ask; sub.textContent = hint ? W.hint(hint) : W.tell;
  const input = el('input', { type: 'text', placeholder: W.ph, autocomplete: 'off', autocapitalize: 'off', spellcheck: false, enterKeyHint: 'go', maxLength: 80 }), go = el('button', { className: 'go', textContent: W.go }), err = el('p', { className: 'err' }), form = el('form', {}, input, go);
  input.setAttribute('aria-label', W.ph); err.setAttribute('role', 'alert');
  return new Promise((done) => {
    form.onsubmit = async (e) => {
      e.preventDefault(); if (go.disabled || !input.value.trim()) return input.focus();
      go.disabled = true; go.textContent = W.busy; err.textContent = ''; form.classList.remove('no');
      const got = await open(input.value).catch(() => null); go.disabled = false; go.textContent = W.go;
      if (got) return done(got);
      err.textContent = W.no; void form.offsetWidth; form.classList.add('no'); input.select();
    };
    body.replaceChildren(form, err); if (preview) body.append(el('button', { type: 'button', className: 'lnk', textContent: W.skip, onclick: () => done(null) }));
    if (!matchMedia('(pointer: coarse)').matches) input.focus();
  });
}

// 加密的书：先等到时间，再问暗号。解开后返回里面的内容
export async function askPass({ hint, openAt, open, en, theme, preview }) {
  const ui = build({ en, theme }), t = openTime({ openAt }); if (t) await countdown(ui, t, preview && t > Date.now());
  const cfg = await passphrase(ui, hint, open, preview); await ui.leave(); return cfg;
}
// 没有暗号、只定了时间的书。到点前就在等的，到点自己拆开；到点后才来的，直接看书
export async function waitOpen({ openAt, en, theme, name, preview }) {
  const t = openTime({ openAt }); if (!t || (!preview && t <= Date.now())) return;
  const ui = build({ en, theme, name }); await countdown(ui, t, preview); await ui.leave();
}
// 链接被截断：说一声，不要拿示例书冒充
export function notice(en) {
  const ui = build({ en }); ui.title.textContent = ui.W.bad; ui.sub.textContent = ui.W.badTell;
  ui.body.append(el('button', { type: 'button', className: 'lnk', textContent: ui.W.demo, onclick: () => ui.g.remove() }));
}
