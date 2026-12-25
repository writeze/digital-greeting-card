// 把一本书拼成一个 HTML 文件。工坊（浏览器里）和 tools/pack.mjs（命令行）都用它。
// html：index.html 的内容；js：lib/player.js；pixel：src/pixel.js；icon：图标的 data: 地址；sfx：{ 名字: data: 地址 }
// data：{ __CARD, __BAKED_SRC, __DIMS, __ASSETS, __STICKER_MAP }，设了暗号就先用 seal 加密，传 sealed 进来
const tag = (js) => js.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
const lit = (v) => JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function onefile({ html, js, pixel, icon, sfx, data, sealed = null, title, en = false }) {
  const swap = (from, to) => { if (!html.includes(from)) throw new Error('index.html 里找不到：' + from); html = html.replace(from, () => to); };
  swap('<script src="src/pixel.js"></script>', `<script>${tag(pixel)}</script>`);
  swap(/<script type="importmap">[^<]*<\/script>\n/.exec(html)?.[0] || '<script type="importmap">', '');
  const vars = { __SFX: sfx, ...(sealed ? { __SEALED: sealed } : data) };
  swap('<script type="module" src="src/boot.js"></script>', `<script>${Object.entries(vars).filter(([, v]) => v !== undefined).map(([k, v]) => `window.${k}=${lit(v)};`).join('')}</script>\n<script>${tag(js)}</script>`);
  // 单文件旁边没有清单和图标：清单去掉，图标写进网页。分享图也去掉，免得聊天软件抓成示例书的图
  swap('<link rel="manifest" href="manifest.json">\n', ''); swap('href="assets/icon-180.png"', `href="${icon}"`);
  html = html.replace(/<link rel="modulepreload"[^>]*>\n?/g, ''); // 程序已经整个写进来了，不用再预先下载模块
  html = html.replace(/<script>\n\/\* 这本书的内容和封面用的图[\s\S]*?<\/script>\n/, ''); // 图片也都在这一个文件里
  html = html.replace(/<meta (?:property="og:image"|name="twitter:[a-z]+")[^>]*>\n/g, '');
  // 加密的书，标题和封面也不能露出来
  const name = sealed ? (en ? 'A sealed little book' : '一本封好的小书') : title;
  html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(name)}</title>`).replace(/(<meta property="og:title" content=")[^"]*"/, (_, a) => `${a}${esc(name)}"`);
  if (en) html = html.replace(/<html lang="[^"]*">/, '<html lang="en">').replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*"/g, (_, a) => `${a}A 3D pop-up book greeting card"`);
  // 不能跑脚本的地方给一句话
  swap('<!--plain-->', `<noscript><p style="font:16px/1.6 sans-serif;padding:24px">${esc(name)}${en ? ': this book needs JavaScript. Try opening it in another browser.' : '：这本书需要打开 JavaScript 才能翻，换个浏览器试试。'}</p></noscript>`);
  // 等待页：叠一张封面本身的图，加载时看到的就是这本书
  if (!sealed && data.__BAKED_SRC?.face0) swap('<span></span></div></div>', `<span></span></div><img alt="" decoding="sync" src="${data.__BAKED_SRC.face0.s}" style="position:absolute;inset:0;width:100%;height:100%;border-radius:inherit;z-index:1"></div>`);
  return html;
}
// assets/sfx/ 里的录音，浏览器里没法列目录，所以写在这里（test/ 会核对）
export const SFX = ['ding', 'land-1', 'land-2', 'land-3', 'off', 'on', 'thump-1', 'thump-2', 'thump-3', 'tick', 'triangle'];
// 已经画进书页里的图不用再带一份，文件能小一半
export function slim(cfg) { const c = { ...cfg }; for (const k of ['photoDataUrl', 'phoneDataUrl', 'presenterDataUrl', 'wisherDataUrl', 'customStickers', 'lock']) delete c[k]; return c; }
