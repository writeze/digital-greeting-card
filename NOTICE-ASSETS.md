# 素材来源和许可

代码用 MIT 许可（见 `LICENSE`）。下面列出仓库里各类非代码素材的来源与许可。

| 文件 | 来源 | 许可 |
|---|---|---|
| `lib/three.module.js` | three.js | MIT，版权归 three.js 作者 |
| `assets/props/*.webp`（蛋糕、礼物、两个气球、彩球） | StockSnap.io 上的照片，抠图后缩小 | CC0。原始页面链接没有记录 |
| `assets/characters/boy.webp`、`assets/characters/girl/*.webp` | 原创绘本风通用男生/女生占位立绘（完全虚构，无真人肖像） | 和代码一样，MIT |
| `assets/demo/photo.jpg` | 原创绘本风通用占位合照（完全虚构，无真人肖像） | 和代码一样，MIT |
| `assets/vista/*.webp`（雪山和草地） | 本项目用 Blender 程序化建模渲染，没有用外部模型和贴图 | 和代码一样，MIT |
| `assets/clawd/*.webp`（披风版 Clawd） | 本项目用 Blender 建模渲染；形象归 Anthropic，见下面 Clawd 那一行 | 只作非商业的个人展示 |
| `assets/late.webp` 和名字带 `-s` 的图（开机时先用的小图） | 由 `tools/late.mjs` 从本页列出的图片缩小而来 | 和各自的原图一样 |
| `assets/cover/window.webp`、`window-s.webp`（封面拱窗里的月夜剪纸） | 作者用 Midjourney 生成，裁切、压缩 | 可以随本项目使用；AI 生成的图在有些地区不受著作权保护 |
| `assets/cover/christmas-en-*.webp` | `tools/skin.mjs` 把封面的皮面、烫金字、铜角和拱窗的边框预先画好存下来（拱窗里的画是上一行那张，不在里面） | 和代码一样，MIT |
| `assets/stickers/{christmas,newyear,birthday,cute}/*.webp` | 原创节日与主题绘本贴纸包（圣诞、新年、生日、日常可爱共 12 枚） | 和代码一样，MIT |
| `assets/stickers/{spring,summer,autumn,travel}/*.webp` | 四季和旅行贴纸包共 12 枚。2026 年 12 月用 OpenAI 的图像生成（通过 Codex）按上面那 12 枚的画风生成，逐张挑选后去背景、缩小到 256 像素 | 和代码一样，MIT |
| `assets/sfx/thump-*.mp3`、`land-*.mp3` | Kenney「Impact Sounds」<https://kenney.nl/assets/impact-sounds>，裁短、统一音量、转成 MP3 | CC0 |
| `assets/sfx/tick.mp3`、`on.mp3`、`off.mp3` | Kenney「UI Audio」<https://kenney.nl/assets/ui-audio>，处理同上 | CC0 |
| `assets/sfx/triangle.mp3` | Freesound，cabled_mess <https://freesound.org/people/cabled_mess/sounds/349504/>，处理同上 | CC0 |
| `assets/sfx/ding.mp3` | Freesound，LegitCheese <https://freesound.org/people/LegitCheese/sounds/571513/>，处理同上 | CC0 |
| 翻页的纸声、背景音乐、八音盒小曲、屏幕页的 8-bit 音乐 | 运行时用 Web Audio 现场合成，没有音频文件 | 纪念日和新年小曲是本项目写的。《生日快乐》《铃儿响叮当》《平安夜》《友谊地久天长》的旋律属于公有领域 |
| `docs/demo-duo.mp4`、`demo-iphone.mp4`、`demo-hero.mp4`、`demo-flip.gif`、`intro-zh.mp4`、`intro-en.mp4` 和它们的封面图 | 本项目在模拟器里录的画面，手机外框是自己画的；配乐是书里八音盒的《平安夜》和《铃儿响叮当》（公有领域） | 和代码一样，MIT；其中的 Clawd 见下一行 |
| Clawd（像素小螃蟹） | Anthropic 的吉祥物形象，这里是用像素重新画的 | 本项目是非官方的个人作品，和 Anthropic 没有关系。要商用，请换成你自己的角色 |

手写字体没有放进仓库。推荐霞鹜文楷，它用 SIL Open Font License 授权。下载后转成 WOFF2，放到 `fonts/hand.woff2`，再在内容文件的 `assets` 里打开 `handFont: 'fonts/hand.woff2'` 那一行。
