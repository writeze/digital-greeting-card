# デジタルグリーティングカード · Digital Greeting Card

<p align="center">
  <a href="README.md">简体中文</a> · <a href="README.en.md">English</a> · <b>日本語</b> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  <a href="https://writeze.github.io/digital-greeting-card/docs/intro-en.mp4"><img src="docs/demo-flip.gif" alt="iPhone Duo で開いた英語版クリスマスの本" width="720" /></a>
  <br><sub>画像をクリックすると紹介ムービー（53 秒・英語）</sub>
</p>

PC やスマートフォンのブラウザでそのままめくれる、3D 飛び出す絵本風のデジタルグリーティングカードです。紙のしなりや光影、折りたたみスマホ型カレンダー、リアルタイム合成の効果音とオルゴール音楽が入っています。ページは厚紙で、閉じると一枚ずつぴったり重なります。

**2.1 の新機能**：英語版クリスマスの 1 冊が、雪山と草原の屋外の景色、使い込んだ革の表紙、透明なガラスのボタンに変わり、スマホでのページめくりもなめらかになりました。最初に読み込む量は 3 MB から約 1 MB に減りました。[この 1 冊を開く](https://writeze.github.io/digital-greeting-card/?book=christmas-en)。

**2.0 の新機能**：9 冊のひな形、ブラウザだけで 1 ファイルに書き出し、開封日時、合言葉、返事のポストカード、画像版と印刷。変更点は [CHANGELOG.md](CHANGELOG.md)。

- **オンライン体験（動画視聴＋そのままページをめくれます）**：<https://writeze.github.io/digital-greeting-card/start.html?lang=ja>
- **ライブカスタム工房（ページ別文章編集・ドラッグ固定ステッカー・ミニマル切替・リンク共有）**：<https://writeze.github.io/digital-greeting-card/studio.html?lang=ja>
- **スマホでの様子**：[紹介ムービー（53 秒・英語）](https://writeze.github.io/digital-greeting-card/docs/intro-en.mp4) · [iPhone Duo（32 秒）](https://writeze.github.io/digital-greeting-card/docs/demo-duo.mp4) · [iPhone（39 秒）](https://writeze.github.io/digital-greeting-card/docs/demo-iphone.mp4)
- **ほかの本のデモ動画**：[機能とテンプレート概要（48 秒）](https://writeze.github.io/digital-greeting-card/docs/demo-overview.mp4) · [記念日フルデモ（76 秒）](https://writeze.github.io/digital-greeting-card/docs/demo-anniversary.mp4)

| カスタム工房・Clawd メニュー | ミニマルモード（`?minimal=1`） |
|---|---|
| ![カスタム工房](docs/preview-studio.jpg) | ![ミニマルモード](docs/preview-minimal.jpg) |

## これは何ですか？

「エンジン」「テーマ」「コンテンツ設定」を分けたフロントエンドのウェブカードテンプレートです。

- **3D 実装を書かずに使える**：ページめくり、飛び出す仕掛け、ライティング、マウス・トラックパッド・スマホのタッチ操作、効果音とオルゴールは `src/` に揃っています。
- **設定ファイル 1 つで差し替え**：名前、物語、写真、立ち絵、カレンダー日付、テーマ、エンディング曲を `content/*.js` にまとめています。
- **オフライン動作する 1 つの HTML に書き出し可能**：9〜12 MB の単一ファイルになるため、そのまま送っても無料ホスティングに置いても開けます。

## 9 冊のひな形

`anniversary`（記念日）、`birthday`（誕生日）、`christmas`（クリスマス）、`newyear`（新年）、`graduation`（卒業）、`thanks`（感謝）の中国語版 6 冊と、`anniversary-en`、`birthday-en`、`christmas-en` の英語版 3 冊があります。工房で日本語に書き換えられます。物語はすべて架空、人物はオリジナルイラストで、個人情報は含まれていません。

## 作って送る

1. [工房](https://writeze.github.io/digital-greeting-card/studio.html?lang=ja)で 1 冊選び、文章・写真・ステッカーを変えます。下書きは自分のブラウザに残ります。
2. 「送る」で開け方を決めます。
   - **開封日時**：それまでは封筒とカウントダウンだけが見えます。相手の端末の時計で判定します。
   - **合言葉**：本全体を暗号化します（PBKDF2 + AES-GCM）。忘れると開けません。短い合言葉は推測されやすくなります。日時だけの場合は暗号化されません。
   - **返事を書く**：読み終えた人のひとことがポストカードになり、保存して送れます。
3. 「1 ファイルで書き出す」で、写真と音が入った 9〜12 MB の HTML ができます。オフラインで開けます。

3D を表示できない端末では画像版に切り替わります。`?plain` で直接開け、冊子として印刷もできます。

AI コーディングアシスタントと一緒に作る場合は、まず [AGENTS.md](AGENTS.md) を読ませてください。スタイル参考語、配色表、素材サイト一覧は [docs/风格与配色参考.md](docs/风格与配色参考.md) にあります。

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

必要な環境：Python 3、Node.js 20 以上、Chrome（コマンドラインでの書き出し用）。工房から書き出すだけなら何も要りません。

```bash
python3 tools/serve.py . 8791
```

<http://localhost:8791/start.html> または <http://localhost:8791/> を開きます（`?book=birthday`、`?theme=spring`、`?slots` に対応）。

## コマンドラインで書き出す

```bash
npm install
npm run build -- --book=christmas
```

`build/christmas.html` が出力されます。工房で書き出した JSON は `--config=my-book.json` で渡せます。`--open-at=`、`--pass=`、`--hint=` で開封日時と合言葉も指定できます。そのまま送信するか、GitHub Pages / Cloudflare Pages / Netlify / Vercel などで公開できます。

## ライセンス

コードおよび同梱のプレースホルダーイラストは MIT ライセンス（[LICENSE](LICENSE)）。サードパーティと小道具素材の表記は [NOTICE-ASSETS.md](NOTICE-ASSETS.md) を参照してください。
