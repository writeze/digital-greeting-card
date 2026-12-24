// 工坊的「寄出」页：定时拆封、暗号、回信，和真正把书交出去的几种办法（单文件、链接、二维码、打印）。
// 单文件在浏览器里直接做好：开一个看不见的预览把每页画出来，再和 lib/player.js 拼成一个 HTML。照片不会上传到任何地方。
import { PRESETS } from '../content/presets.js';
import { clone } from '../content/names.js';
import { applyOverrides } from '../content/apply.js';
import { onefile, slim, SFX } from './onefile.js';
import { seal, toB64, cleanPass, encodeShare } from './share.js';

const T = {
  zh: { openL: '什么时候能拆', openNote: '到点之前打开，只看得到信封和倒计时。不填就随时能看。', clear: '清除', passL: '暗号', passPh: '比如你们才知道的一个地名', hintPh: '给对方的提示（可以不填）', passNote: '填了以后，链接和文件都会加密。暗号没有找回的办法，请自己记好，另外告诉对方。', passShort: '太短，容易被猜到，建议 6 个字以上。', see: '看看对方打开时的样子',
    reply: '看完可以写一张回信明信片', replyNote: '回信只存在对方手机里，由对方自己发给你。',
    outL: '寄出去', file: '导出单文件', fileNote: '一个 HTML，照片都在里面，没网也能看。微信、邮件当文件发。', link: '复制链接', qr: '二维码', print: '图片版 / 打印', linkNote: '链接最方便，但带不走你上传的照片。',
    s1: '正在画书页…', s2: '正在拼成一个文件…', done: (mb) => `已导出（${mb} MB）`, fail: '没导出来，刷新页面再试一次。', slow: '画了两分钟还没好，换台电脑或关掉别的网页再试。', past: '这个时间已经过了，对方可以直接看。' },
  en: { openL: 'When it can be opened', openNote: 'Before then, they only see an envelope and a countdown. Leave empty to open any time.', clear: 'Clear', passL: 'Passphrase', passPh: 'e.g. a place only you two know', hintPh: 'A hint for them (optional)', passNote: 'The link and the file are encrypted with it. It cannot be recovered, so keep it, and tell them separately.', passShort: 'Easy to guess. Try 6 characters or more.', see: 'See what they see first',
    reply: 'Let them write back a postcard', replyNote: 'The postcard stays on their device until they send it to you.',
    outL: 'Send it', file: 'Export one file', fileNote: 'One HTML file with your photos inside. Works offline; send it as an attachment.', link: 'Copy link', qr: 'QR code', print: 'Pictures / print', linkNote: 'A link is easiest, but it cannot carry photos you uploaded.',
    s1: 'Drawing the pages…', s2: 'Putting the file together…', done: (mb) => `Exported (${mb} MB)`, fail: 'Export failed. Reload the page and try again.', slow: 'Still drawing after two minutes. Close other tabs or try another computer.', past: 'That time has passed, so it opens right away.' },
  ja: { openL: '開けられる日時', openNote: 'それまでは封筒とカウントダウンだけが見えます。空欄ならいつでも開けます。', clear: '消す', passL: '合言葉', passPh: '例：二人だけが知っている場所', hintPh: 'ヒント（なくても可）', passNote: 'リンクもファイルも暗号化されます。合言葉は復元できないので控えておき、別に伝えてください。', passShort: '短くて当てられやすいです。6 文字以上がおすすめ。', see: '相手に見える画面を確認',
    reply: '読んだ人が返事のはがきを書ける', replyNote: 'はがきは相手の端末にだけ残り、相手が自分で送ります。',
    outL: '送る', file: '1 ファイルで書き出す', fileNote: '写真も入った HTML ひとつ。オフラインで開けます。添付で送ってください。', link: 'リンクをコピー', qr: 'QR コード', print: '画像版・印刷', linkNote: 'リンクは手軽ですが、アップロードした写真は入りません。',
    s1: 'ページを描いています…', s2: 'ファイルにまとめています…', done: (mb) => `書き出しました（${mb} MB）`, fail: '書き出せませんでした。再読み込みしてもう一度。', slow: '2 分たっても終わりません。他のタブを閉じるか別の PC でお試しください。', past: 'この日時は過ぎているので、すぐ開けます。' },
  ko: { openL: '열 수 있는 시간', openNote: '그 전에는 봉투와 카운트다운만 보입니다. 비워 두면 언제든 열립니다.', clear: '지우기', passL: '암호', passPh: '예: 둘만 아는 장소', hintPh: '힌트 (선택)', passNote: '링크와 파일이 암호화됩니다. 암호는 복구할 수 없으니 적어 두고 따로 알려 주세요.', passShort: '짧으면 쉽게 맞힐 수 있어요. 6자 이상을 권합니다.', see: '받는 사람 화면 미리 보기',
    reply: '받은 사람이 답장 엽서를 쓸 수 있게', replyNote: '엽서는 받은 사람 기기에만 있고, 직접 보내야 전달됩니다.',
    outL: '보내기', file: '파일 하나로 내보내기', fileNote: '사진까지 든 HTML 하나. 오프라인에서도 열립니다. 첨부 파일로 보내세요.', link: '링크 복사', qr: 'QR 코드', print: '그림판 / 인쇄', linkNote: '링크가 가장 간편하지만 올린 사진은 담기지 않습니다.',
    s1: '페이지를 그리는 중…', s2: '파일로 묶는 중…', done: (mb) => `내보냈습니다 (${mb} MB)`, fail: '내보내지 못했습니다. 새로고침 후 다시 시도하세요.', slow: '2분이 지나도 끝나지 않습니다. 다른 탭을 닫거나 다른 컴퓨터에서 해 보세요.', past: '이미 지난 시간이라 바로 열립니다.' },
};

const text = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return r.text(); };
const dataURL = async (u) => { if (/^data:/i.test(u)) return u; const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); const b = await r.blob(); return new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(b); }); };

// 开一个看不见的预览，让它把所有图画好交回来
function bake(query) {
  return new Promise((ok, no) => {
    const f = Object.assign(document.createElement('iframe'), { title: 'export' }); f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
    f.style.cssText = 'position:fixed;left:0;top:0;width:1000px;height:700px;border:0;opacity:0;pointer-events:none;z-index:-1';
    const end = (fn, v) => { clearTimeout(t); removeEventListener('message', on); f.remove(); fn(v); };
    const on = (e) => { if (e.source === f.contentWindow && e.data?.type === 'baked') end(ok, e.data.out); }, t = setTimeout(() => end(no, new Error('slow')), 120000);
    addEventListener('message', on); f.src = 'index.html?studio=1&bake=post&' + query; document.body.append(f);
  });
}

// plan：{ book, cfg, query, pass, hint }。返回 { html, name }
export async function makeFile({ book, cfg, query, pass, hint }, step = () => {}) {
  step('s1'); const [out, html, js, pixel, icon, ...snd] = await Promise.all([bake(query), text('index.html'), text('lib/player.js'), text('src/pixel.js'), dataURL('assets/icon-180.png'), ...SFX.map((n) => dataURL(`assets/sfx/${n}.mp3`))]);
  step('s2'); const dims = out.__dims || {}; delete out.__dims;
  const B = applyOverrides(clone((await PRESETS[book]()).default), cfg), en = B.lang === 'en', assets = { photo: await dataURL(B.assets.photo) }; if (B.assets.phone) assets.phone = await dataURL(B.assets.phone);
  const map = {}; for (const { src } of B.placedStickers || []) if (/^(assets\/|https?:)/.test(src)) try { map[src] = await dataURL(src); } catch (e) { /* 别的网站不让拿的图：留着原地址，联网时照样显示 */ }
  const data = { __CARD: { book, cfg: slim(cfg) }, __BAKED_SRC: out, __DIMS: dims, __ASSETS: assets, __STICKER_MAP: Object.keys(map).length ? map : undefined };
  const sealed = cleanPass(pass) ? { hint, openAt: cfg.seal?.openAt, en, theme: B.theme, data: toB64(await seal(new TextEncoder().encode(JSON.stringify(data)), pass)) } : null;
  const safe = (s) => String(s).replace(/[\\/:*?"<>|\s]+/g, ' ').trim().slice(0, 40);
  return { html: onefile({ html, js, pixel, icon, sfx: Object.fromEntries(SFX.map((n, i) => [n, snd[i]])), data, sealed, title: B.meta.title, en }), name: (sealed ? (en ? 'a little book' : '一本小书') : safe(B.cover.name) || 'card') + '.html' };
}

// host：放界面的地方。api：{ lang(), state, payload(), query(), toast, preview(参数), save(), shareUrl(), openQr(), book() }
export function setupSend(host, api) {
  const S = api.state, w = () => T[api.lang()] || T.en, $ = (s) => host.querySelector(s); let busy = false;
  const local = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); };
  const note = () => { $('#sdPassNote').textContent = S.pass && [...cleanPass(S.pass)].length < 6 ? w().passShort : w().passNote; $('#sdOpenNote').textContent = S.openAt && new Date(S.openAt) <= new Date() ? w().past : w().openNote; $('#sdSee').disabled = !S.pass && !(S.openAt && new Date(S.openAt) > new Date()); };
  function render() {
    const u = w();
    host.innerHTML = `<div class="blk"><div class="blk-hd"><label for="sdOpen">${u.openL}</label><button type="button" class="link-btn" id="sdClear">${u.clear}</button></div><input class="inp" type="datetime-local" id="sdOpen"><p class="note" id="sdOpenNote"></p></div>
<div class="blk"><div class="blk-hd"><label for="sdPass">${u.passL}</label></div><input class="inp" type="text" id="sdPass" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="80" placeholder="${u.passPh}"><input class="inp" type="text" id="sdHint" maxlength="80" aria-label="${u.hintPh}" placeholder="${u.hintPh}"><p class="note" id="sdPassNote"></p><button type="button" class="soft-btn" id="sdSee" style="align-self:flex-start">${u.see}</button></div>
<div class="blk"><div class="group"><div class="item"><div><span class="lbl">${u.reply}</span><div class="note">${u.replyNote}</div></div><label class="switch"><input type="checkbox" id="sdReply" aria-label="${u.reply}"><span class="slider"></span></label></div></div></div>
<div class="blk"><div class="blk-hd"><span>${u.outL}</span></div><button type="button" class="send-pri" id="sdFile"><span>${u.file}</span></button><p class="note">${u.fileNote}</p><div class="btn-row"><button type="button" class="soft-btn" id="sdLink">${u.link}</button><button type="button" class="soft-btn" id="sdQr">${u.qr}</button><button type="button" class="soft-btn" id="sdPrint">${u.print}</button></div><p class="note">${u.linkNote}</p></div>`;
    $('#sdOpen').value = S.openAt ? local(S.openAt) : ''; $('#sdPass').value = S.pass; $('#sdHint').value = S.hint; $('#sdReply').checked = S.reply; note();
    $('#sdOpen').onchange = (e) => { const d = new Date(e.target.value); S.openAt = e.target.value && !isNaN(d) ? d.toISOString() : ''; note(); api.save(); };
    $('#sdClear').onclick = () => { S.openAt = ''; $('#sdOpen').value = ''; note(); api.save(); };
    $('#sdPass').oninput = (e) => { S.pass = e.target.value; note(); }; $('#sdHint').oninput = (e) => { S.hint = e.target.value; };
    $('#sdReply').onchange = (e) => { S.reply = e.target.checked; api.save(); };
    $('#sdSee').onclick = () => api.preview({ gate: S.pass ? 'pass' : 'time', hint: S.pass ? S.hint : '' });
    $('#sdFile').onclick = exportFile; $('#sdLink').onclick = () => api.copyLink(); $('#sdQr').onclick = () => api.openQr();
    $('#sdPrint').onclick = () => { api.save(); window.open('index.html?studio=1&plain&' + api.query(), '_blank'); };
  }
  async function exportFile() {
    if (busy) return; busy = true; api.save(); const b = $('#sdFile'), label = b.firstChild; b.classList.add('busy'); b.setAttribute('aria-busy', 'true');
    const say = (t) => { const el = $('#sdFile')?.firstChild; if (el) el.textContent = t; };
    try {
      const { html, name } = await makeFile({ book: api.book(), cfg: api.payload(), query: api.query(), pass: S.pass, hint: S.hint }, (k) => say(w()[k])), blob = new Blob([html], { type: 'text/html;charset=utf-8' }), a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name });
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); api.toast(w().done((blob.size / 1048576).toFixed(1)));
    } catch (e) { console.error(e); api.toast(e.message === 'slow' ? w().slow : w().fail); }
    busy = false; const n = $('#sdFile'); n.classList.remove('busy'); n.removeAttribute('aria-busy'); say(w().file);
  }
  return { render };
}
export { encodeShare };
