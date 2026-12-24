# What you can replace

(English version of the Chinese guide in `docs/`.)

The book has four layers. The further down, the more work it is to change:

| Layer | Where | Effort | Notes |
|---|---|---|---|
| Text | `content/*.js` | Edit text | The comment after each field gives its length limit and examples |
| Pictures | `assets/` + `assets` in `content/*.js` | Swap files | The photo, two characters, four wish-page poses |
| Theme | `theme` in `content/*.js`, or `themes/index.js` | Pick a name / copy one and change colours | Cover, paper colour, falling items, stickers, desk, bunting, pixel screen |
| Interactions | `src/main.js`, `src/content.js` | Write code | What stands up on each page and what happens when you tap it |

Two switches help while you work:

- Add `?slots` to the address: every text field gets a blue dashed outline labelled with its name in the content file (for example `pages.screen.big`).
- Add `?theme=spring` to try another theme without changing files. `?book=birthday-en` switches to another book, `?lang=en` opens the English anniversary book, and `?plain` shows the picture edition.

## 1. Text

The example books are made up:

- `content/anniversary.js`: Xiaoman and Ashu, one year together (Chinese).
- `content/anniversary-en.js`: the same book in English, for Maya.
- `content/birthday.js`: Xiaohe and Azhou, a birthday in the seventh year since they met (Chinese).
- `content/birthday-en.js`: nine years of friendship, for Nora.
- `content/christmas.js` and `content/christmas-en.js`: a Christmas book in Chinese and in English.
- `content/newyear.js`, `content/graduation.js`, `content/thanks.js`: Lunar New Year, graduation and a thank-you to a teacher (Chinese).

Copy one, make it yours, add a line for it in `content/presets.js`, then set `DEFAULT` in `content/book.js` to your file name.

Real details work best: the date, the place, how many hours on the train, how many messages, what you ate that day. They beat adjectives.

Length limits in the comments are counted in Chinese characters. For English, `anniversary-en.js` shows lengths that fit; check with `?slots`.

| Where | Field | Length | Examples |
|---|---|---|---|
| Cover script | `cover.script` | 14–18 letters | Happy Birthday / Happy Anniversary / Merry Christmas / Happy New Year / Congratulations |
| Cover name | `cover.name` | short | For Maya / To Ann |
| The two names | `people` | — | `to` the reader, `from` the sender, `code` the spelling on the barcode. When the studio changes the cover name, it looks here to change the book title, tab title, greeting, back cover and barcode too. If you edit the names by hand, update this as well |
| Cover volume | `cover.vol` | one line | VOL. 1 · 2026 / VOL. 3 · 1000 DAYS |
| Cover window | `cover.window` | — | `['wisher', 'presenter']` two people / `['wisher']` one person / `'photo'` the photo |
| Opening title | `pages.intro.title` | 2 short lines | One Year\nTogether. / Happy\nBirthday. |
| Opening lead | `pages.intro.lead` | 2 lines | Which day or which moment it started |
| Sticky note | `pages.intro.note` | 2 short lines | Take your\ntime |
| Foldable-phone calendar | `pages.intro.phone` | `date` (`'12-24'` or `'2027-02-14'`), short `mark`, `title`, `meta` | Stands up and opens on the contents page, lights up and counts down; tap to see it large |
| NO.1 big text | `pages.screen.big` | 2 lines | Six months apart,\ntalking past midnight. |
| NO.1 pixel chat | `pages.screen.chat` | 4 short lines | `[text, second it appears, 'l' them / 'r' you]` |
| NO.1 words that drop | `pages.screen.beat` | Chinese: exactly 4 characters. English: two short words | HOT LOCO |
| NO.1 red stamp | `pages.screen.stamp` | Same as above | MADE UP / SLEEP NOW |
| NO.2 counter | `pages.laugh.counter` | short | Text that changes at 10 and 20 laughs |
| NO.3 spec sheet | `pages.photo.specs` | 6 rows, short label and value | `['Shutter', 'a stranger pressed it']`, `['Shots', '27 taken, 1 kept']` |
| NO.3 large view | `pages.photo.lightbox` | a title line and one or two sentences | Where it was, who took it |
| NO.4 big text | `pages.launch.big` | 2 lines, English or numbers | DAY\n365 / AGE\n+1 / YEAR\nONE |
| NO.4 slides | `pages.launch.slides` | 7 slides, short big and small text | When a slide starts with Only, the presenter spins. Real numbers are best: how many times you met, how many hours on the train |
| NO.5 wish | `pages.wish.wished` | 2 lines | Appears after the candles go out |
| NO.6 greeting | `pages.finale.big` | greeting + name | Happy Birthday,\nMaya. / Merry Christmas,\nAnn. |
| NO.6 tune | `pages.finale.tune` | — | `'anniversary'` original music box tune / `'birthday'` Happy Birthday / `'christmas'` Jingle Bells / `'newyear'` original New Year tune / `'auldlangsyne'` Auld Lang Syne / `'silentnight'` Silent Night / `null` none |
| Inside back cover | `pages.end` | one big line, one small line | To be continued. / More pages next year. |
| Back cover | `pages.back.text` | 2 lines | Made by Rowan for Maya\nDay 365 together |
| Page titles and hints | `spreads` | short titles | A hint says how to play the page; change it if you change the interaction |
| What Clawd says | `clawd` | short lines | 0 is the cover, 8 the back cover; tap Clawd for another line |
| Year | `year` | 4 digits | This year if left out. The studio records the year the card was made |
| Opening date | `seal: { openAt }` | ISO time | `'2027-02-14T00:00:00Z'`. Until then only the envelope and a countdown show |
| Reply | `reply` | — | `false` removes Write back from the last page |

Text over the limit does not overflow; it shrinks to fit. Shrunk too far, it looks poor.

## 2. Pictures

| Picture | File | Requirements | When you swap it |
|---|---|---|---|
| Photo | `assets/demo/photo.jpg` | 3:4 portrait, about 1200 × 1600 | Change `photoCrops`: which part the instant photo on the opening page and the close-up on the photo page show, in source pixels. The built-in placeholder has no real person in it |
| Phone screenshot (optional) | `assets.phone` | Landscape, about 5:3 | Empty: the phone draws a month calendar and countdown. Filled: the image shows on the foldable phone and in the large view |
| Presenter | `assets/characters/boy.webp` | Transparent, feet on the bottom edge | A generic placeholder in picture-book style; stands by the big screen on the launch page, 13 cm tall (about half a page) |
| Person on the wish page | `assets/characters/girl/*.webp` | Four images of the same size, feet aligned: stand, wish (eyes closed), happy (after the candles), wave (when tapped) | A generic placeholder; with only one picture, use it for all four. Height is 0.93 times the presenter |

**Scale**: characters are placed on the "presenter is 13 cm" scale, and the other person is 0.93 times that.

- The two people in the cover window follow the same scale, feet aligned.
- Cut-outs from real photos too: feet on the bottom edge, little space above the head.

The cake, gift, balloons and baubles in `assets/props/` are public-domain (CC0) photo cut-outs. Sources are in `NOTICE-ASSETS.md`.

## 3. Themes

`themes/index.js` has seven; write `theme: 'name'` in the content file:

| Name | Look | Good for |
|---|---|---|
| `winter` | Dusty rose cloth, light wood desk, paper snowflakes | Winter birthdays and anniversaries |
| `christmas` | Pine green cloth with gold, dark wood desk, holly, red and green bunting | Christmas, anniversaries around Christmas Eve |
| `newyear` | Vermilion cloth with warm gold, falling gold stars | New Year, Lunar New Year |
| `spring` | Olive green cloth, green gingham, cherry petals | Spring anniversaries, graduation |
| `summer` | Lake blue cloth, blue gingham, starfish and bubbles, fireflies on the pixel screen | Summer birthdays, seaside trips |
| `autumn` | Clay cloth, dark wood desk, maple leaves | Autumn anniversaries |
| `travel` | Indigo cloth, navy cutting mat like a chart, paper planes, tickets, a route drawn on the photo page | Long distance, travel, people who met on a trip |

A theme sets:

- Cover cloth colour, the sky and ground in the cover window, the gold pattern around the window.
- Paper colour and torn colour band of each spread. With a dark band, give the title a light text colour (`ink`).
- Falling items: snow, petals, leaves, bubbles, stars.
- Patterns for stickers and paper cut-outs on the desk: `flake`, `holly`, `blossom`, `leaf`, `shell`, `plane`, `tree`, `ticket`, `sun`.
- Sticker finish: leave `stickerPack` out or set `'laser'` for holographic stickers, `'classic'` for flat printed ones, `'none'` for no stickers, or a pack name such as `'christmas'` for illustrated ones.
- Cover foil colour: set `cover.foil` in the theme to a `#` colour; without one the foil is gold.
- Desk and bunting patterns.
- The sky, ground, trees and falling items on the pixel screen in chapter one.

To add one: copy a block and change its name and colours. Pick three or four main colours and use lighter and darker versions of them for the rest. Then page through with `?theme=new-name` and check two things:

- Text on dark colour bands is readable.
- The cover cloth and the gold go together.

## 4. Interactions (remove or customize as needed)

Each spread has one piece that stands up. Changing text and pictures does not change the interactions. Ones you don't need can be turned off or replaced (no foldable phone: set `pages.intro.phone` to `null`; no presenter or wish-page person: leave that `assets` entry empty).

Changing an interaction means changing code. Where each one lives:

| Spread | Interaction | Code | To change only its look |
|---|---|---|---|
| Cover | Tap to open; Clawd can be picked up and thrown | `buddy*` in `main.js` | Change the `cover` text and window |
| Contents | The foldable phone stands up and opens; instant photo and stickers peel off | `phoneArts` / `LOOSE` in `content.js`, `phoneUpdate` in `main.js` | Change `pages.intro.phone` for the date and caption, or fill `assets.phone` for a screenshot; sticker patterns follow the theme |
| NO.1 On screen | Tap the screen for 8-bit music; four big words drop | `pixel.js`, `playBeat` in `main.js` | Change `screen.chat`, `beat`, `stamp`; the pixel scene colours follow the theme |
| NO.2 Inside joke | Hold the laughing face, it keeps laughing and counts | `laughNow` in `main.js` | Change `laugh.counter` |
| NO.3 Photo | Tap the photo for a large view | `openLightbox` in `main.js` | Swap the photo and `lightbox` |
| NO.4 Launch event | Tap the presenter for the next slide; drag the glass water drops | `nextSlide` in `main.js`, the water drops in `play.js` | Change `slides`, swap the presenter |
| NO.5 Make a wish | Hold the cake or blow into the mic; the candles go out and the wish appears; the person beside it closes their eyes, smiles, waves | `flameUpdate` in `main.js` | Change `wish.wished`, swap the wish-page person |
| NO.6 | Pop balloons, open the gift for confetti, play the music box tune | `popBalloon`, `burst` in `main.js`, `TUNES` in `play.js` | Change `finale`, `tune`; add tunes to `TUNES` in the same format |
| Back cover | Barcode | page 15 in `content.js` | Change `barcode`, `back.text` |
| Desk | The envelope opens; holographic stickers peel off the sheet and stick in the book | `buildProps` in `props.js` | The letter uses `cover.name`; change the sticker designs in `LASER` in `foil-art.js` |
| Sounds | Book thump, buttons, bell | `BANK` in `foley.js` | Replace the MP3 of the same name in `assets/sfx/`; add the name of any new file to `BANK` and to `SFX` in `onefile.js`, and packing includes it |
| Thickness | Edges of the thick card, and the thin gaps between sheets | `bow` and `lift` in `sheet.js`, `TH` and `gaps` in `main.js` | `TH` is one sheet in centimetres. Keep the gaps thinner than the sheets, or the book looks inflated |
| Envelope and passphrase | Opening date, decryption | `gate.js`, `share.js` | Change the words and look in `gate.js` |
| Reply | The postcard | `drawPostcard` in `reply.js` | Colours follow the theme |
| Picture edition | Without 3D, and for printing | `flat.js` | Print rules are in its CSS |

To add a new interaction, the easy way is to change "what happens when it is tapped", not "what stands up":

1. In `buildPieces` in `content.js`, give the piece a new `action` name.
2. In `pieceAction` in `main.js`, write what that name does.

The wish-page person (`action: 'wave'`) was added this way; use it as an example.
