# 数字贺卡 · Digital Greeting Card

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0071e3)](https://writeze.github.io/digital-greeting-card/start.html?lang=zh)
[![CI](https://github.com/writeze/digital-greeting-card/actions/workflows/ci.yml/badge.svg)](https://github.com/writeze/digital-greeting-card/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/writeze/digital-greeting-card)](https://github.com/writeze/digital-greeting-card/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

<p align="center">
  <b>简体中文</b> · <a href="README.en.md">English</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  <a href="https://writeze.github.io/digital-greeting-card/docs/intro-zh.mp4"><img src="docs/demo-flip.gif" alt="在 iPhone Duo 上翻开英文圣诞那本" width="720" /></a>
  <br><sub>点图看介绍短片（53 秒）</sub>
</p>

一本能在电脑和手机浏览器里翻开的 3D 立体书贺卡。翻开每一页都有立起来的纸艺机关、折叠屏日历、光影变化，还有实录加现场合成的音效和八音盒音乐。内页是厚卡纸，合上时一层层叠实，越往后翻左边越厚。

**2.1 新增**：英文圣诞那本换成雪山和草地的户外场景、磨旧的皮面封面、清透的玻璃按钮，手机上翻页更顺，第一次打开要下的内容从 3 MB 减到约 1 MB。[翻开这一本](https://writeze.github.io/digital-greeting-card/?book=christmas-en)。

**2.0 新增**：九本底板、网页里直接导出单文件、定时拆封、暗号、写回信、图片版和打印。改了什么见 [CHANGELOG.md](CHANGELOG.md)。

- **在线体验（看演示视频 + 直接翻书）**：<https://writeze.github.io/digital-greeting-card/start.html?lang=zh>
- **实时定制工坊（零代码改全书文字、放贴纸拖动定位置、切极简/圣诞/新年、在网页里导出单文件，设拆封时间和暗号）**：<https://writeze.github.io/digital-greeting-card/studio.html?lang=zh>
- **快捷入口**：[极简纯净版](https://writeze.github.io/digital-greeting-card/?theme=winter&desk=oak&minimal=1) · [圣诞限定版](https://writeze.github.io/digital-greeting-card/?theme=christmas&stickers=christmas) · [新年限定版](https://writeze.github.io/digital-greeting-card/?theme=newyear&stickers=newyear) · [English Edition](https://writeze.github.io/digital-greeting-card/?lang=en)
- **手机上的样子**：[介绍短片（53 秒）](https://writeze.github.io/digital-greeting-card/docs/intro-zh.mp4) · [iPhone Duo（32 秒）](https://writeze.github.io/digital-greeting-card/docs/demo-duo.mp4) · [iPhone（39 秒）](https://writeze.github.io/digital-greeting-card/docs/demo-iphone.mp4)
- **其他书的演示**：[模板与功能总览（48 秒）](https://writeze.github.io/digital-greeting-card/docs/demo-overview.mp4) · [纪念日完整样片（76 秒）](https://writeze.github.io/digital-greeting-card/docs/demo-anniversary.mp4)

| 实时定制工坊与 Clawd 快捷菜单 | 极简纯净模式（`?minimal=1`） |
|---|---|
| ![定制工坊与 Clawd 菜单](docs/preview-studio.jpg) | ![极简纯净模式](docs/preview-minimal.jpg) |

## 这是什么

一套把「书本引擎」「主题配色」「个人内容」拆开的纯前端网页贺卡模板：

- **不用自己写 3D 翻页**：纸张弯曲、立体件弹起、桌面光影、鼠标/触控板/手机触摸手势、音效和八音盒都已经写在 `src/` 里。
- **改一个配置文件就能换内容**：名字、故事、合照、人物立绘、折叠屏日历日期、配色主题、结尾八音盒曲目都集中在 `content/*.js`。
- **能打包成单个离线 HTML**：工坊里点一下就行，打完包约 9–12 MB，字体和音效都在文件里，断网也能打开，可以直接把文件发给对方，或者免费放到静态托管上发链接。

## 节日限定与个人概念应用

这套立体书不只用于固定模板，重点是可以通过主题、桌面、飘落物、贴纸包和内容组合出多种变化，应用到你自己的个人概念上：

- **圣诞限定主题（`?theme=christmas&stickers=christmas`）**：松绿烫金布面封面、冬青剪纸与雪花飘落、深木桌与红绿彩旗，搭配圣诞树、热可可、红丝带金铃铛 3 枚专属绘本贴纸，适合平安夜、圣诞或冬季纪念日。
- **新年限定主题（`?theme=newyear&stickers=newyear`）**：朱红配暖金布面与金星飘落，搭配红灯笼、金云纹红包、大橘子 3 枚专属绘本贴纸，适合跨年与春节祝福。
- **极简纯净版（`?minimal=1`）与周边装扮开关**：如果不想堆太多装饰，可以一键关闭桌面的纸胶带卷、铅笔、顶部彩旗、碎纸、桌宠与默认贴纸，只保留安静的桌面与立体书本身；也可以在 [实时预览工坊](https://writeze.github.io/digital-greeting-card/studio.html?lang=zh) 里逐项开关，点选把单张贴纸放到当前页并在书里直接拖动定位置。
- **镭射贴纸与烫金封面（默认打开）**：书页上的贴纸是镭射膜，封面的手写字、边框和图案是烫金。反光只跟看过去的角度、鼠标和手机倾斜走，不会自己闪。贴纸能从一角揭起来，轻轻放下就粘在新位置，用力甩会飞出去。想要以前的纯色印刷贴纸，加 `?stickers=classic`，或者在内容文件里写 `stickerPack: 'classic'`。
- **桌上的信封和贴纸张**：信封点一下会打开，信纸上写着封面上的名字。旁边有一张 8 款镭射贴纸，揭一枚拖到书页上就能贴，点一下会自己找空的地方贴好。收卡的人贴过的会记在自己的设备上，下次打开还在。
- **更多贴纸包与自定义上传**：内置圣诞、新年、生日、日常、春、夏、秋、旅行 8 套手绘贴纸包（四季和旅行可以和同名配色一起用，比如 `?theme=spring&stickers=spring`），并支持上传本地贴纸（PNG/WebP/SVG）或贴入免版权素材站图片链接，自动加白色切纸边。
- **个人概念延伸**：把内容、贴纸和互动自由组合，可以做成「情侣冷战暗号本」「异地欠债记账本」「家里宠物的年度汇报」「旅行纪念手帐」或「个人作品集小册子」。

## 九本底板

| 底板 | 写给谁 | 配色 | 八音盒 |
|---|---|---|---|
| `anniversary` / `anniversary-en` | 在一起一周年（中 / 英） | 圣诞松绿 | 原创纪念日小曲 |
| `birthday` / `birthday-en` | 朋友的生日（中 / 英） | 旅行靛蓝 / 夏日湖蓝 | 生日歌 |
| `christmas` / `christmas-en` | 圣诞节（中 / 英） | 圣诞松绿 | 铃儿响叮当 / 平安夜 |
| `newyear` | 回家过年，日历自动圈出下一个春节 | 新年朱红 | 原创新年小曲 |
| `graduation` | 同桌四年，毕业了 | 春日橄榄绿 | 友谊地久天长 |
| `thanks` | 谢谢老师 | 秋日陶土 | 原创纪念日小曲 |

书里的人和故事都是虚构的，人物是原创绘本插画，不含任何真实个人信息。写在 `content/` 里，每段字后面有字数上限和可以换成的写法。

## 怎么做一本发出去

1. 打开[定制工坊](https://writeze.github.io/digital-greeting-card/studio.html?lang=zh)，挑一本底板，改字、换照片、贴贴纸，右边马上能看到。草稿存在你自己的浏览器里，关了下次接着改。
2. 在「寄出」里选怎么拆：
   - **定时拆封**：到点之前只看得到信封和倒计时，到了自己打开。时间按对方设备的时钟算。
   - **暗号**：用暗号加密整本书（PBKDF2 + AES-GCM），答对了才解得开。没有后门，暗号丢了就打不开；太短的暗号容易被人试出来。只设时间、不设暗号的书没有加密，懂技术的人能提前看到内容。
   - **写回信**：看完最后一页，对方可以写几句话，画成一张同色的明信片存下来发给你。不想要可以关掉。
3. 点「导出单文件」，得到一个约 9–12 MB 的 HTML，照片、音效都在里面，断网也能打开。没有传照片的话，也可以复制链接或扫码。

打不开 3D 的设备会自动换成图片版；网址加 `?plain` 可以直接看图片版，也能打印成纸质小册子。

用 AI 编程助手一起改时，先让它读 [AGENTS.md](AGENTS.md)。它会先问你想快速套用还是自己定制，再按场合推荐 2–3 个方向帮你往下做。风格参考词、色板、交互写法和素材网站整理在 [docs/风格与配色参考.md](docs/风格与配色参考.md)。

## 哪些地方可以改

| 部分 | 改哪里 | 能怎么改 |
|---|---|---|
| **文字和故事** | `content/*.js` | 封面烫金字、目录开场、聊天记录、参数表、7 页发布会幻灯片、愿望、封底落款和小角色台词 |
| **照片和人物** | `assets/` + `content/*.js` | 换成自己的合照、人物或宠物立绘（许愿页支持 4 个姿势），封面圆窗支持双人 / 单人 / 合照 |
| **折叠屏手机** | `pages.intro.phone` / `assets.phone` | 填日期就自动画月历和倒数；填了 `assets.phone` 就直接显示横屏截图；不需要可设为 `null` |
| **配色和主题** | `theme` / `themes/index.js` | 内置 7 套：`christmas`、`newyear`、`travel`、`winter`、`spring`、`summer`、`autumn`，也可以复制一套自己调色 |
| **声音和小曲** | `pages.finale.tune` / `src/play.js` / `assets/sfx/` | 书落桌、按钮、铃声是实录；翻页声、背景音乐、8-bit 音效、笑声和八音盒用 Web Audio 现场合成（原创的纪念日和新年小曲、生日歌、铃儿响叮当、平安夜、友谊地久天长，也可自己写旋律） |
| **交互和手势** | `src/main.js` | 电脑支持鼠标、触控板与快捷键（`←`/`→` 翻页、`0`–`8` 跳页、`M`/`S` 音乐音效、`A` 自动翻页、`F` 全屏、`C` Clawd 菜单），手机支持单指滑页、双指捏合缩放与拖动，具体改法见 [docs/可替换清单.md](docs/可替换清单.md) |

![手机竖屏实测](docs/preview-mobile.jpg)

## 本地预览

需要 Python 3（预览用）、Node.js 20+ 和 Chrome（命令行打包用）。只用工坊导出的话，什么都不用装。

```bash
python3 tools/serve.py . 8791
```

打开 <http://localhost:8791/start.html> 看总览，或直接打开 <http://localhost:8791/> 翻书。网址参数可以组合：

| 参数 | 作用 |
|---|---|
| `?book=christmas` | 换一本底板，名字见上面的表（默认 `anniversary`） |
| `?theme=spring` | 临时看别的主题：`winter`、`christmas`、`newyear`、`spring`、`summer`、`autumn`、`travel` |
| `?minimal=1` | 极简模式：隐藏桌面胶带、彩旗、桌宠与默认贴纸，只留书本与干净桌面 |
| `?plain` | 图片版：一页页的图，能打印 |
| `?slots` | 用蓝色虚线框标出每段字在内容文件里的字段名 |

## 用命令行打包

```bash
npm install
npm run build -- --book=christmas
```

输出 `build/christmas.html`。工坊里导出的 JSON 方案也能直接打包，并设时间和暗号：

```bash
npm run build -- --config=my-book.json --open-at=2027-02-14T00:00:00+08:00 --pass=你们的暗号 --hint=提示
```

不写参数打纪念日和生日两本，`-- --all` 打全部底板。

## 改了代码以后

```bash
npm test
```

```bash
npm run test:e2e
```

第一条检查内容文件、加密和链接格式；第二条在真的浏览器里把每本书、手机尺寸、信封和导出走一遍，要用到 Chrome。改了 `src/`、`content/` 或 `themes/` 要跑一次 `npm run player`，工坊导出用的播放器（`lib/player.js`）才会更新。

## 放到网上分享

| 平台 | 怎么放 |
|---|---|
| GitHub Pages | 仓库设置开启 Pages，可以直接用整个目录，也可以只传打包好的 HTML 并改名为 `index.html` |
| Cloudflare Pages | 新建项目选「直接上传」，上传打包好的 HTML |
| Netlify | 把包含 HTML 的文件夹拖进 Netlify Drop |
| Vercel | 用 `vercel` 命令行部署该目录 |

## 许可

代码、内置绘本占位人物和占位合照均采用 MIT 许可，见 [LICENSE](LICENSE)。第三方库和道具图来源见 [NOTICE-ASSETS.md](NOTICE-ASSETS.md)。
