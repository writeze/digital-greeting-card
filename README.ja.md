# デジタルグリーティングカード · Digital Greeting Card

<p align="center">
  <a href="README.md">简体中文</a> · <a href="README.en.md">English</a> · <b>日本語</b> · <a href="README.ko.md">한국어</a>
</p>

PC やスマートフォンのブラウザでそのままめくれる、3D 飛び出す絵本風のデジタルグリーティングカードです。紙のしなりや光影、折りたたみスマホ型カレンダー、リアルタイム合成の効果音とオルゴール音楽が入っています。

- **オンライン体験（動画視聴＋そのままページをめくれます）**：<https://writeze.github.io/digital-greeting-card/start.html?lang=ja>
- **ライブカスタム工房（ページ別文章編集・ドラッグ固定ステッカー・ミニマル切替・リンク共有）**：<https://writeze.github.io/digital-greeting-card/studio.html?lang=ja>
- **デモ動画**：[機能とテンプレート概要（48 秒）](https://writeze.github.io/digital-greeting-card/docs/demo-overview.mp4) · [記念日フルデモ（76 秒）](https://writeze.github.io/digital-greeting-card/docs/demo-anniversary.mp4)

<p align="center">
  <img src="docs/demo-flip.gif" alt="3D 飛び出す絵本デモ" width="720" />
</p>

| カスタム工房・Clawd メニュー | ミニマルモード（`?minimal=1`） |
|---|---|
| ![カスタム工房](docs/preview-studio.jpg) | ![ミニマルモード](docs/preview-minimal.jpg) |

## これは何ですか？

「エンジン」「テーマ」「コンテンツ設定」を分けたフロントエンドのウェブカードテンプレートです。

- **3D 実装を書かずに使える**：ページめくり、飛び出す仕掛け、ライティング、マウス・トラックパッド・スマホのタッチ操作、効果音とオルゴールは `src/` に揃っています。
- **設定ファイル 1 つで差し替え**：名前、物語、写真、立ち絵、カレンダー日付、テーマ、エンディング曲を `content/*.js` にまとめています。
- **オフライン動作する 1 つの HTML に書き出し可能**：約 9 MB の単一ファイルになるため、そのまま送っても無料ホスティングに置いても開けます。

## できること

- **記念日カード**（`content/anniversary.js`）：記念日カウントダウン付きカレンダー、8-bit チャット演出、ポラロイドとスペック表、発表会スライド、ろうそく吹き消し、オリジナルオルゴール。
- **誕生日カード**（`content/birthday.js`）：誕生日カレンダー、思い出ネタ、マイクまたは長押しでのろうそく吹き消し、ハッピーバースデーのオルゴール。
- **その他の記念ブック**：卒業祝い、年賀状、旅行記、小さなポートフォリオなど。

同梱の 2 セットは架空のストーリーとオリジナル絵本イラストで作られており、個人情報は含まれていません。

## 2 通りの進め方：すばやく作る／じっくりカスタマイズ

- **すばやく作る**：記念日か誕生日を選び、名前・日付・写真 1 枚・短い文章・テーマだけ変えてすぐ HTML に書き出せます。
- **じっくりカスタマイズ**：好みの画風と配色（絵本、ドット絵、線画、フィルム写真、切り絵、ネオン、和紙、コミックなど）を決め、実写写真・スマホ画面スクショ・ペットや人物の切り抜きを入れ、仕掛けを残す／省く／足す（シェイク降雪、封筒レター、複数ポラロイド、音声メッセージなど）まで自由に組めます。

AI コーディングアシスタントと一緒に作る場合は、まず [AGENTS.md](AGENTS.md) を読ませてください。すばやく作るかじっくり作るかを確認してから、用途に合う 2〜3 案を提案します。スタイル参考語、配色表、仕掛けの指定例、素材サイト一覧は [docs/风格与配色参考.md](docs/风格与配色参考.md) にあります。

## 変更できるところ

| 項目 | 場所 | できること |
|---|---|---|
| **文章** | `content/*.js` | 表紙の文字、目次、チャット、写真スペック表、スライド 7 枚、願い事、裏表紙 |
| **写真・立ち絵** | `assets/` + `content/*.js` | 写真、発表者、4 ポーズの願い事キャラ、表紙丸窓（2 人／1 人／写真） |
| **折りたたみスマホ** | `pages.intro.phone` / `assets.phone` | 指定日の月暦とカウントダウンを自動描画。横長スクショへの差し替えや `null` で非表示も可能 |
| **テーマ** | `theme` / `themes/index.js` | 7 種内蔵（`christmas`、`newyear`、`travel`、`winter`、`spring`、`summer`、`autumn`）。複製して自作も可 |
| **サウンド** | `pages.finale.tune` / `src/play.js` / `assets/sfx/` | 本を置く音・ボタン・ベルは録音、ページをめくる音・BGM・8-bit 効果音・笑い声・オルゴールは Web Audio 合成 |
| **操作・スマホ** | `src/main.js` | PC のマウス・トラックパッド、スマホのスワイプ・ピンチ拡大縮小に対応。詳細は [docs/可替换清单.md](docs/可替换清单.md) |

![スマホ縦画面デモ](docs/preview-mobile.jpg)

## ローカルプレビュー

必要な環境：Python 3、Node.js 18 以上、Chrome（書き出し用）。

```bash
python3 tools/serve.py . 8791
```

<http://localhost:8791/start.html> または <http://localhost:8791/> を開きます（`?book=birthday`、`?theme=spring`、`?slots` に対応）。

## 単一 HTML にまとめる

```bash
npm install
node tools/bake.mjs --book=anniversary
node tools/pack.mjs --book=anniversary
```

`build/anniversary.html` が出力されます（誕生日版は `--book=birthday`、両方まとめては `npm run build`）。そのまま送信するか、GitHub Pages / Cloudflare Pages / Netlify / Vercel などで公開できます。

## ライセンス

コードおよび同梱のプレースホルダーイラストは MIT ライセンス（[LICENSE](LICENSE)）。サードパーティと小道具素材の表記は [NOTICE-ASSETS.md](NOTICE-ASSETS.md) を参照してください。
