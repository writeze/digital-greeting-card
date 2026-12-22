# 数字贺卡 · Digital Greeting Card

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0071e3)](https://writeze.github.io/digital-greeting-card/start.html?lang=zh)
[![CI](https://github.com/writeze/digital-greeting-card/actions/workflows/ci.yml/badge.svg)](https://github.com/writeze/digital-greeting-card/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/writeze/digital-greeting-card)](https://github.com/writeze/digital-greeting-card/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

<p align="center">
  <b>简体中文</b> · <a href="README.en.md">English</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

一本能在电脑和手机浏览器里翻开的 3D 立体书贺卡。翻开每一页都有立起来的纸艺机关、折叠屏日历、光影变化，还有实录加现场合成的音效和八音盒音乐。

- **在线体验（看演示视频 + 直接翻书）**：<https://writeze.github.io/digital-greeting-card/start.html?lang=zh>
- **实时定制工坊（零代码改全书文字、放贴纸拖动定位置、切极简/圣诞/新年、一键生成可直发分享链接与手机扫码二维码）**：<https://writeze.github.io/digital-greeting-card/studio.html?lang=zh>
- **快捷入口**：[极简纯净版](https://writeze.github.io/digital-greeting-card/?theme=winter&desk=oak&minimal=1) · [圣诞限定版](https://writeze.github.io/digital-greeting-card/?theme=christmas&stickers=christmas) · [新年限定版](https://writeze.github.io/digital-greeting-card/?theme=newyear&stickers=newyear) · [English Edition](https://writeze.github.io/digital-greeting-card/?lang=en)
- **完整演示视频**：[模板与功能总览（48 秒）](https://writeze.github.io/digital-greeting-card/docs/demo-overview.mp4) · [纪念日完整样片（76 秒）](https://writeze.github.io/digital-greeting-card/docs/demo-anniversary.mp4)

<p align="center">
  <img src="docs/demo-flip.gif" alt="3D 立体书翻页与机关演示" width="720" />
</p>

| 实时定制工坊与 Clawd 快捷菜单 | 极简纯净模式（`?minimal=1`） |
|---|---|
| ![定制工坊与 Clawd 菜单](docs/preview-studio.jpg) | ![极简纯净模式](docs/preview-minimal.jpg) |

## 这是什么

一套把「书本引擎」「主题配色」「个人内容」拆开的纯前端网页贺卡模板：

- **不用自己写 3D 翻页**：纸张弯曲、立体件弹起、桌面光影、鼠标/触控板/手机触摸手势、音效和八音盒都已经写在 `src/` 里。
- **改一个配置文件就能换内容**：名字、故事、合照、人物立绘、折叠屏日历日期、配色主题、结尾八音盒曲目都集中在 `content/*.js`。
- **能打包成单个离线 HTML**：打完包约 9 MB，字体和音效都在文件里，断网也能打开，可以直接把文件发给对方，或者免费放到静态托管上发链接。

## 节日限定与个人概念应用

这套立体书不只用于固定模板，重点是可以通过主题、桌面、飘落物、贴纸包和内容组合出多种变化，应用到你自己的个人概念上：

- **圣诞限定主题（`?theme=christmas&stickers=christmas`）**：松绿烫金布面封面、冬青剪纸与雪花飘落、深木桌与红绿彩旗，搭配圣诞树、热可可、红丝带金铃铛 3 枚专属绘本贴纸，适合平安夜、圣诞或冬季纪念日。
- **新年限定主题（`?theme=newyear&stickers=newyear`）**：朱红配暖金布面与金星飘落，搭配红灯笼、金云纹红包、大橘子 3 枚专属绘本贴纸，适合跨年与春节祝福。
- **极简纯净版（`?minimal=1`）与周边装扮开关**：如果不想堆太多装饰，可以一键关闭桌面的纸胶带卷、铅笔、顶部彩旗、碎纸、桌宠与默认贴纸，只保留安静的桌面与立体书本身；也可以在 [实时预览工坊](https://writeze.github.io/digital-greeting-card/studio.html?lang=zh) 里逐项开关，点选把单张贴纸放到当前页并在书里直接拖动定位置。
- **镭射贴纸与烫金封面（默认打开）**：书页上的贴纸是镭射膜，封面的手写字、边框和图案是烫金。反光只跟看过去的角度、鼠标和手机倾斜走，不会自己闪。贴纸能从一角揭起来，轻轻放下就粘在新位置，用力甩会飞出去。想要以前的纯色印刷贴纸，加 `?stickers=classic`，或者在内容文件里写 `stickerPack: 'classic'`。
- **桌上的信封和贴纸张**：信封点一下会打开，信纸上写着封面上的名字。旁边有一张 8 款镭射贴纸，揭一枚拖到书页上就能贴，点一下会自己找空的地方贴好。收卡的人贴过的会记在自己的设备上，下次打开还在。
- **更多贴纸包与自定义上传**：内置圣诞、新年、生日、日常、春、夏、秋、旅行 8 套手绘贴纸包（四季和旅行可以和同名配色一起用，比如 `?theme=spring&stickers=spring`），并支持上传本地贴纸（PNG/WebP/SVG）或贴入免版权素材站图片链接，自动加白色切纸边。
- **个人概念延伸**：把内容、贴纸和互动自由组合，可以做成「情侣冷战暗号本」「异地欠债记账本」「家里宠物的年度汇报」「旅行纪念手帐」或「个人作品集小册子」。

## 可以做什么

- **情侣纪念日贺卡**（`content/anniversary.js`）：折叠屏纪念日历和倒数、聊天暗号、合照和参数表、年度发布会、吹蜡烛许愿、原创纪念日八音盒。
- **生日贺卡**（`content/birthday.js`）：送给朋友、家人或恋人，包含生日倒数日历、共同老梗、生日发布会、对着麦克风或长按吹蜡烛、生日歌八音盒。
- **其他场合的电子小书**：换掉文案和配色，也能改成毕业纪念、新年贺卡、旅行回顾或个人小册子。

仓库里的两套演示用的是虚构故事和原创绘本人物，不含任何真实个人信息。

## 两种做法：快速套用，或者按自己想法改

- **快速套用**：从纪念日或生日里选一套，只改收件人名字、日期、1 张合照和几句短话，挑 1 套内置主题，直接打包就能发出去。
- **慢慢定制**：先想好你们喜欢的画风和颜色（比如绘本、像素、线稿、胶片、剪纸、霓虹、和纸、漫画），放进自己的实拍合照、手机聊天截图、人物或宠物立绘，再决定每页机关留哪些、删哪些，或者继续加新玩法（比如摇一摇落雪、封底拆信封、多张拍立得墙、语音彩蛋）。

用 AI 编程助手一起改时，先让它读 [AGENTS.md](AGENTS.md)。它会先问你想快速套用还是自己定制，再按场合推荐 2–3 个方向帮你往下做。风格参考词、色板、交互写法和素材网站整理在 [docs/风格与配色参考.md](docs/风格与配色参考.md)。

## 哪些地方可以改

| 部分 | 改哪里 | 能怎么改 |
|---|---|---|
| **文字和故事** | `content/*.js` | 封面烫金字、目录开场、聊天记录、参数表、7 页发布会幻灯片、愿望、封底落款和小角色台词 |
| **照片和人物** | `assets/` + `content/*.js` | 换成自己的合照、人物或宠物立绘（许愿页支持 4 个姿势），封面圆窗支持双人 / 单人 / 合照 |
| **折叠屏手机** | `pages.intro.phone` / `assets.phone` | 填日期就自动画月历和倒数；填了 `assets.phone` 就直接显示横屏截图；不需要可设为 `null` |
| **配色和主题** | `theme` / `themes/index.js` | 内置 7 套：`christmas`、`newyear`、`travel`、`winter`、`spring`、`summer`、`autumn`，也可以复制一套自己调色 |
| **声音和小曲** | `pages.finale.tune` / `src/play.js` / `assets/sfx/` | 书落桌、按钮、铃声是实录；翻页声、背景音乐、8-bit 音效、笑声和八音盒用 Web Audio 现场合成（纪念日原创曲 / 生日歌，也可自己写旋律） |
| **交互和手势** | `src/main.js` | 电脑支持鼠标、触控板与快捷键（`←`/`→` 翻页、`0`–`8` 跳页、`M`/`S` 音乐音效、`A` 自动翻页、`F` 全屏、`C` Clawd 菜单），手机支持单指滑页、双指捏合缩放与拖动，具体改法见 [docs/可替换清单.md](docs/可替换清单.md) |

![手机竖屏实测](docs/preview-mobile.jpg)

## 本地预览

需要 Python 3（预览用）、Node.js 18+ 和 Chrome（打包用）。

```bash
python3 tools/serve.py . 8791
```

打开 <http://localhost:8791/start.html> 看总览，或直接打开 <http://localhost:8791/> 翻书。网址参数可以组合：

| 参数 | 作用 |
|---|---|
| `?book=anniversary` / `?book=birthday` | 切换纪念日或生日（默认纪念日） |
| `?theme=spring` | 临时看别的主题：`winter`、`christmas`、`newyear`、`spring`、`summer`、`autumn`、`travel` |
| `?minimal=1` | 极简模式：隐藏桌面胶带、彩旗、桌宠与默认贴纸，只留书本与干净桌面 |
| `?slots` | 用蓝色虚线框标出每段字在内容文件里的字段名 |

## 打包成单个离线 HTML

```bash
npm install
node tools/bake.mjs --book=anniversary
node tools/pack.mjs --book=anniversary
```

输出 `build/anniversary.html`（生日版把 `anniversary` 换成 `birthday`，两套一起打用 `npm run build`）。这个文件断网也能在电脑和手机浏览器里打开。

## 放到网上分享

| 平台 | 怎么放 |
|---|---|
| GitHub Pages | 仓库设置开启 Pages，可以直接用整个目录，也可以只传打包好的 HTML 并改名为 `index.html` |
| Cloudflare Pages | 新建项目选「直接上传」，上传打包好的 HTML |
| Netlify | 把包含 HTML 的文件夹拖进 Netlify Drop |
| Vercel | 用 `vercel` 命令行部署该目录 |

## 许可

代码、内置绘本占位人物和占位合照均采用 MIT 许可，见 [LICENSE](LICENSE)。第三方库和道具图来源见 [NOTICE-ASSETS.md](NOTICE-ASSETS.md)。
