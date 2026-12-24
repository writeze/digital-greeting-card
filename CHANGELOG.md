# 更新记录 · Changelog

## 2.0.0（2026-12-24）

### 新增

- **九本底板**：圣诞、新年、毕业、感谢各一本，生日和圣诞各加一本英文版。
- **网页里导出单文件**：工坊新增「寄出」页，直接生成一个断网也能打开的 HTML，照片和音效都在里面，不用装 Node。
- **定时拆封**：到点之前只看得到信封和倒计时，到了自己打开。
- **暗号**：PBKDF2 + AES-GCM 加密整本书，答对才解得开。
- **写回信**：收卡的人可以写几句话，做成同色的明信片存下来。
- **图片版**：不能用 3D 的设备自动换成一页页的图；`?plain` 直接打开，也能打印。以前 `?plain` 是空白页。
- **工坊草稿**：关了网页，下次接着改，刚打的字也不会丢。
- 八音盒新增《友谊地久天长》和《平安夜》。
- 换页时，页面文字会报给读屏软件。

### 改动

- 内页换成厚卡纸：合上时一层层叠实、封面平整，纸边看得清楚，越往后翻左边越厚。
- 分享链接改用压缩格式，更短。
- three.js 从 r169 升到 r188；esbuild 和 playwright-core 也换成新版。命令行打包需要 Node.js 20 以上。
- 内容文件在 `content/presets.js` 里登记，不再写在 `content/book.js`。
- `npm run build -- --book=名字` 一条命令打包，也接受工坊导出的 JSON（`--config=`）。

### 修复

- 换了收卡人的名字以后，书里不再留着示例里的名字。
- 英文气泡和长标题会自动调整大小，不再过宽或出框。
- 参数异常的分享链接不会再弄坏书；链接少了一截会说明，不拿示例书冒充。
- iPhone 上从主屏幕打开时，底栏的图标和玻璃底对齐了；转屏以后书也能完整显示。
- 中文圣诞书不再写送卡人的示例名字；在工坊里填了名字才会出现。

### 从 1.x 升级

以前发出去的 `#c=` 链接和已经打包好的 HTML 都照样能打开。自己加过底板的话，把 `content/book.js` 里那一行挪到 `content/presets.js`。

---

## 2.0.0 (2026-12-24), in English

### Added

- **Nine books**: new Christmas, New Year, graduation and thank-you books, plus English birthday and Christmas editions.
- **One-file export in the browser**: the studio's new Send tab makes a single offline HTML with your photos and sounds inside. No Node needed.
- **Opening date**: only an envelope and a countdown show until the time you set.
- **Passphrase**: encrypts the whole book with PBKDF2 + AES-GCM.
- **Write back**: the reader can write a few words and save them as a matching postcard.
- **Picture edition**: devices without 3D get the pages as pictures. `?plain` opens it directly, and it prints. It used to be a blank page.
- **Studio drafts**: close the page and pick up where you left off.
- *Auld Lang Syne* and *Silent Night* on the music box.
- Page text is announced to screen readers.

### Changed

- Pages are now thick card. They stack flat and solid when closed, with clear edges, and the left side grows as you turn.
- Share links are compressed and shorter.
- three.js r169 → r188, with newer esbuild and playwright-core. Packing from the command line needs Node.js 20+.
- Books are listed in `content/presets.js` instead of `content/book.js`.
- `npm run build -- --book=name` packs in one command and accepts a JSON preset from the studio (`--config=`).

### Fixed

- Changing the names no longer leaves the sample names in the book.
- English speech bubbles and long titles are sized to fit.
- Malformed share links no longer break the book, and a cut-off link says so instead of showing the sample book.
- On iPhone, a book opened from the Home Screen no longer shows the toolbar icons below their glass bar, and the whole book stays in view after you rotate.
- The Chinese Christmas book no longer carries a sample sender; the name appears once you fill it in.

### Upgrading from 1.x

Old `#c=` links and HTML files you already packed keep working. If you added your own book, move its line from `content/book.js` to `content/presets.js`.
