# 数字贺卡 · Digital Greeting Card

<p align="center">
  <b>简体中文</b> · <a href="README.en.md">English</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

一个开源的 3D 网页立体书数字贺卡模板。在电脑或手机浏览器里打开，就能像真书一样一页页翻开：每一页都有立起来的纸艺机关、光影变化、折叠屏日历、现场合成的音效和八音盒音乐。

| 纪念日模板（圣诞主题） | 生日快乐模板（旅行主题） |
|---|---|
| ![纪念日模板预览](docs/preview-anniversary.jpg) | ![生日模板预览](docs/preview-birthday.jpg) |

## 这是什么

它是一套「引擎 + 主题 + 内容配置」分离的纯前端数字贺卡模板：

- **无需从零写 3D 代码**：翻页物理、纸张弯曲、立体件弹起、桌面光影、触控与触控板手势、背景音乐与音效都内置在 `src/` 引擎中。
- **改配置就能做一本新书**：名字、故事、照片、人物立绘、折叠屏日历日期、主题配色和结尾八音盒曲目，全部集中在一个内容文件里。
- **支持打包成单个离线 HTML 文件**：导出后约 8 MB，不依赖外网字体和外部音频，直接发给对方或在免费静态托管上部署，电脑和手机浏览器都能打开。

## 可以做什么

- **情侣纪念日贺卡**（内置模板：`content/anniversary.js`）：记录纪念日日历与倒数、聊天暗号、第一张合照、年度发布会、许愿吹蜡烛与原创纪念日八音盒。
- **生日快乐贺卡**（内置模板：`content/birthday.js`）：适合送给朋友、家人或恋人，包含生日倒数日历、共同老梗、生日发布会、对着麦克风吹蜡烛与生日歌八音盒。
- **其他场合的自定义数字手帐**：改几行配置和主题，也能做成毕业纪念、新年贺卡、旅行回顾或个人作品集小册子。

仓库内置的两套演示均采用**虚构故事**和**绘本风通用占位人物（男生 / 女生）**，不含任何真实个人信息，可直接用于演示或二次创作。

## 核心思路：先建立你的风格，再统一替换

内置的绘本人物、故事、6 套主题与 9 页互动都是可直接参考的成品级占位符。真正制作自己的贺卡时，建议按以下顺序：

1. **先确定你喜欢的风格**：想要温暖绘本、像素复古、胶片拍立得还是极简手帐？挑一套最接近的主题，或复制一套改出自己的配色与飘落物。
2. **替换成专属元素**：把文字、合照、人物立绘、折叠屏日历（或真实手机截图）、贴纸图案和八音盒曲目换成符合你们风格的内容。
3. **按需增减或定制交互**：并非每个机关都必须保留——不需要折叠屏手机就把 `pages.intro.phone` 设为 `null`，也可以按 [docs/可替换清单.md](docs/可替换清单.md) 增改单页互动与角色。

如果使用 AI 编程助手协作制作，请先让它阅读 [AGENTS.md](AGENTS.md)：它会先问清你的风格偏好和想加入的元素，再在同一套风格下完成替换与打包。不知道怎么描述风格或挑配色，可以直接看 [docs/风格与配色参考.md](docs/风格与配色参考.md)（内含 8 种风格参考词、10 套配色色板、AI 提示词模板及配色/灵感/免费素材网站）。

## 哪些地方可以替换和变化

| 可替换层 | 修改位置 | 支持的变化 |
|---|---|---|
| **文字与故事** | `content/*.js` | 封面烫金字、目录开场、聊天记录、参数表、7 页发布会幻灯片、愿望文案、封底落款与小角色台词 |
| **照片与人物** | `assets/` + `content/*.js` | 替换合照、人物立绘（许愿页支持 4 个互动姿势），封面圆窗支持双人 / 单人 / 合照 |
| **折叠屏日历** | `pages.intro.phone` / `assets.phone` | 按日期自动画月历、红圈标出纪念日并实时算倒数；也可替换成任意横屏手机截图，点击放大 |
| **整体主题** | `theme` 字段 / `themes/index.js` | 内置 6 套主题：`christmas`、`travel`、`winter`、`spring`、`summer`、`autumn`，一键切换封面、纸色、飘落物、贴纸、桌面与彩旗 |
| **声音与曲目** | `pages.finale.tune` / `src/play.js` | 运行时用 Web Audio 合成背景音乐、8-bit 音效、笑声和结尾八音盒（纪念日原创曲 / 生日歌） |
| **交互与手势** | `src/main.js` | 每页自带不同纸艺互动；电脑支持鼠标和触控板，手机支持单指滑页、双指捏合缩放与拖动 |

![手机竖屏实测](docs/preview-mobile.jpg)

## 本地预览

环境要求：Python 3（本地预览）、Node.js 18+ 与 Chrome（打包用）。

```bash
python3 tools/serve.py . 8791
```

打开 <http://localhost:8791/start.html> 查看总览页，或直接打开 <http://localhost:8791/> 翻书。支持以下网址参数组合：

| 参数 | 作用 |
|---|---|
| `?book=anniversary` / `?book=birthday` | 切换纪念日版或生日快乐版（默认纪念日） |
| `?theme=spring` | 临时切换主题：`winter`、`christmas`、`spring`、`summer`、`autumn`、`travel` |
| `?slots` | 用蓝色虚线框标出每段字在内容文件里的字段名，方便对照修改 |

示例：<http://localhost:8791/?book=birthday&theme=summer&slots>

## 改成你自己的

1. 复制 `content/anniversary.js` 或 `content/birthday.js`，改名并在 `content/book.js` 中登记。
2. 按注释里的字数建议修改文案、日期和折叠屏日历设置。
3. 把照片、人物立绘或自定义手机截图放进 `assets/`，更新 `assets` 路径（换合照时同步调整 `photoCrops`）。
4. 改 `theme` 字段挑选主题，或在 `themes/index.js` 中复制一套改色。
5. 开着 `?slots` 逐页检查排版，再在手机竖屏尺寸下确认显示效果。

## 打包成单个离线 HTML

```bash
npm install
node tools/bake.mjs --book=anniversary
node tools/pack.mjs --book=anniversary
```

输出 `build/anniversary.html`（生日版用 `--book=birthday`，两套一起打包用 `npm run build`）。单个 HTML 文件断网即可在电脑和手机浏览器打开。

## 免费托管分享

| 平台 | 部署方式 |
|---|---|
| GitHub Pages | 仓库设置开启 Pages，可直接托管整个目录，或只上传打包好的单文件并改名为 `index.html` |
| Cloudflare Pages | 新建项目选择「直接上传」，上传打包好的 HTML 文件 |
| Netlify | 将包含 HTML 文件的文件夹拖入 Netlify Drop 区域 |
| Vercel | 使用 `vercel` CLI 部署该目录 |

## 许可

代码、内置绘本占位人物与占位合照均采用 MIT 许可，见 [LICENSE](LICENSE)。第三方库与道具图来源见 [NOTICE-ASSETS.md](NOTICE-ASSETS.md)。
