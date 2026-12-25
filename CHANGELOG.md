# 更新记录 · Changelog

## 2.1.2（2026-12-25）

### 修复

- **动起来更连贯**（九本书都有）：按屏幕刷新的节拍算每一帧，不再跟着浏览器报的时间忽早忽晚。翻页时每帧走的步数一样多，不会一快一慢。
- 打开封面、合上书时，镜头慢慢起步、慢慢停下，不再一下子冲出去。
- Clawd 起跳前先蹲一下，起步和落地有过渡；被纸推开时不会一下子换地方。
- 75 赫兹和 144 赫兹的屏幕上，画面比以前流畅。
- **打开更快**（英文圣诞那本）：开机要下载的内容从 3 MB 减到 1 MB。图片和程序同时下载；里面几页先用一张小的缩略图装好，书出现以后再换成原图；声音也挪到后面。每秒 1.5 兆比特的慢网，从 19.6 秒降到 7.1 秒（本机模拟，不是真机）。

### 展示页

- 新增一条 53 秒的介绍短片，中文、英文各一版：第一版和现在并排放，再看 iPhone 和 iPhone Duo 上翻起来的样子。
- iPhone、iPhone Duo 两段录屏重录。Duo 只录展开以后的内屏，书横着放。

---

## 2.1.1（2026-12-25）

### 修复

- **跳页更顺**：一次跳好几页时，风景直接换到要去的那一页，中间经过的不再换一遍。风景图在后台解码，翻页途中不再停顿。
- 第 2 页的旧电脑屏幕改成每秒画 15 格，不再每帧重画、重传。
- 第 5 页的水珠提前准备好，翻到时不再顿一下。
- **iPhone 翻页更顺**：Safari 传一张风景图要 80 毫秒左右，正好卡在翻页里。现在在后台解成像素，再分几帧传完。
- 手机转屏的那一下，画面还没铺满的地方是草地或雪地的颜色，不再闪一块浅色。
- 翻页时 Clawd 不会跳出画面，说的话也会跟着收起来。

### 改动

- **按钮条和提示换成清透的玻璃**（英文圣诞那本）：后面的雪、草和花看得清，边缘会折射。雪地上图标用深色，草地上用白色。
- **展示页和说明文档**放上 iPhone、iPhone Duo 上的两段带壳录屏，加了 2.1 的介绍，英文圣诞那本换了新封面图。

---

## 2.1.0（2026-12-25）

英文圣诞那本（`?book=christmas-en`）换了一套新样子：户外的风景、旧皮面的封面。加 `?cv=0` 就和其他八本一个样子。导出的单文件和工坊里的预览还是用普通样子。

### 新增

- **风景**：书放在户外，翻到不同的页会换地方：雪山的早晨、白天和傍晚，开花的草地。横屏、竖屏各有一套画面。
- **封面**：旧皮面、铜包角、五道书脊棱，正面开了一个拱窗。阴影、铜角和烫金字跟着光线变。
- **能推着书走**：按住书一小会儿再拖，书会在雪上留下印子；手指划过雪地和草地也有痕迹。手机倾斜时画面跟着偏一点。
- **Clawd 的魔法披风**，是立体模型渲染的图。
- **玻璃按钮条**更透明，后面的画面看得清。

### 改动

- 开机更快：在一台 Apple 芯片的 Mac 上、用本地服务器、Chrome 第一次打开，从 7.0 秒缩短到 1.8 秒。手机上会慢一些，模拟器里的 iPhone 是 5–8 秒。等待时有一段动画，网络慢时会多一行说明。
- 转屏时画面直接对齐到新方向，不再拉伸变形。
- 旧手机画得慢时，会更早地降低清晰度，让翻页保持流畅。
- 背景音乐改在后台线程计算；浏览器不支持时还是在前台算。这一项九本书都有。
- 九本书里都夹了照片、票根和纸条，合上时从书口露出来。书脊那边订紧，书口那边撑开；纸比 2.0 薄，叠起来的张数和真的页数一样。

---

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

### 修复

- 工坊里预览还没加载完就选页，不会再跳回第 1 页。

---

## 2.1.2 (2026-12-25), in English

### Fixed

- **Steadier motion** in all nine books: each frame follows the screen's own beat instead of the browser's slightly early or late timestamps, and paper moves the same number of steps every frame.
- The camera eases in and out when the cover opens and the book closes.
- Clawd crouches before a hop, and starts, stops and gets pushed aside without jumping to a new spot.
- Smoother on 75 Hz and 144 Hz screens.
- **Opens faster** (the English Christmas book): the first download drops from 3 MB to 1 MB. Pictures download alongside the code, the inside pages start from one small thumbnail sheet and switch to the full pictures once the book is on screen, and sounds come later. On a simulated 1.5 Mbps connection the wait went from 19.6 s to 7.1 s.
- **Showcase page**: a 53-second introduction film in English and Chinese, and new recordings on iPhone and on the inner screen of iPhone Duo.

---

## 2.1.1 (2026-12-25), in English

### Fixed

- **Smoother page jumps**: jumping over several pages goes straight to the destination's scenery instead of changing it at every page on the way. Scenery is decoded in the background, so it no longer stalls a page turn.
- The old computer on page 2 redraws 15 times a second instead of on every frame.
- The water drops on page 5 are prepared ahead of time, so arriving there no longer stutters.
- **Smoother page turns on iPhone**: Safari took about 80 ms to upload one scenery picture, right in the middle of a turn. Pictures are now turned into pixels in the background and copied over several frames.
- While a phone rotates, the area not yet covered shows the colour of the grass or snow instead of a pale flash.
- Clawd stays inside the picture while pages turn, and the speech bubble closes with the page.

### Changed

- **Clear glass toolbar and hints** (English Christmas book): the snow, grass and flowers behind stay visible, and the edge refracts. Icons are dark on snow and white on grass.
- **Showcase page and READMEs**: two framed recordings on an iPhone and an iPhone Duo, a section on 2.1, and a new cover picture for the English Christmas book.

---

## 2.1.0 (2026-12-25), in English

The English Christmas book (`?book=christmas-en`) has a new look: outdoor scenery and a worn leather cover. Add `?cv=0` to give it the same look as the other eight. Single-file exports and the studio preview still use the ordinary look.

### Added

- **Landscapes**: the book lies outdoors and the place changes as you turn: a snowy mountain at dawn, by day and at dusk, and a meadow in flower. Portrait and landscape screens each have their own pictures.
- **Cover**: worn leather, brass corners, five raised bands and an arched window. Shadows, brass and gilt lettering follow the light.
- **Push the book**: press it for a moment, then drag. It leaves a trail in the snow, and so does your finger. The view shifts a little as you tilt the phone.
- **A magic cape for Clawd**, rendered from a 3D model.
- **Glass toolbar**: clearer, so you can see the scene behind it.

### Changed

- Faster start: from 7.0 to 1.8 seconds on a Mac with Apple silicon (first visit, Chrome, local server). Phones take longer: 5–8 seconds on a simulated iPhone. An animation plays while you wait, and a line of text appears when the connection is slow.
- Rotating the phone snaps to the new layout without stretching the picture.
- Slow phones lower the resolution sooner, so page turns stay smooth.
- Background music is computed in a background thread where the browser supports it, in all nine books.
- All nine books now have photos, ticket stubs and notes tucked inside that peek out when closed. Pages are tight at the spine and open up at the edge. The paper is thinner than in 2.0, and the stack matches the real number of pages.

### Fixed

- Picking a page in the studio before the preview has loaded no longer jumps back to page 1.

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
