# Digital Greeting Card · 数字贺卡

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0071e3)](https://writeze.github.io/digital-greeting-card/start.html?lang=en)
[![CI](https://github.com/writeze/digital-greeting-card/actions/workflows/ci.yml/badge.svg)](https://github.com/writeze/digital-greeting-card/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/writeze/digital-greeting-card)](https://github.com/writeze/digital-greeting-card/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

<p align="center">
  <a href="README.md">简体中文</a> · <b>English</b> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  <a href="https://writeze.github.io/digital-greeting-card/docs/intro-en.mp4"><img src="docs/demo-flip.gif" alt="The English Christmas book on an iPhone Duo" width="720" /></a>
  <br><sub>Click for the introduction film (53s)</sub>
</p>

An open-source 3D pop-up book greeting card that runs right in desktop and mobile browsers. Each spread pops up with paper physics, dynamic lighting, a tent-folding calendar phone, and sound effects and music-box tunes, part recorded and part synthesized in the browser. Pages are thick card that stacks flat when the book is closed, and the left side grows as you turn.

**New in 2.1**: the English Christmas book moves outdoors, to snow and a meadow, with a worn leather cover, clear glass buttons and smoother page turns on phones. Its first download drops from 3 MB to about 1 MB. [Open it](https://writeze.github.io/digital-greeting-card/?book=christmas-en).

**New in 2.0**: nine books, one-file export from the browser, opening dates, passphrases, reply postcards, and a picture edition that prints. See [CHANGELOG.md](CHANGELOG.md).

- **Live Overview & Demos**: <https://writeze.github.io/digital-greeting-card/start.html?lang=en>
- **Live Customizer Studio (Edit every spread, drag-to-pin stickers, Minimal Mode, Clawd Menu, one-file export, opening dates and passphrases)**: <https://writeze.github.io/digital-greeting-card/studio.html?lang=en>
- **Direct Links**: [English 3D Book](https://writeze.github.io/digital-greeting-card/?lang=en) · [Minimal Mode](https://writeze.github.io/digital-greeting-card/?theme=winter&desk=oak&minimal=1&lang=en) · [Christmas Edition](https://writeze.github.io/digital-greeting-card/?theme=christmas&stickers=christmas&lang=en) · [Lunar New Year](https://writeze.github.io/digital-greeting-card/?theme=newyear&stickers=newyear&lang=en)
- **On a phone**: [Introduction (53s)](https://writeze.github.io/digital-greeting-card/docs/intro-en.mp4) · [iPhone Duo (32s)](https://writeze.github.io/digital-greeting-card/docs/demo-duo.mp4) · [iPhone (39s)](https://writeze.github.io/digital-greeting-card/docs/demo-iphone.mp4)
- **The other books**: [Overview & Mobile Touch (48s)](https://writeze.github.io/digital-greeting-card/docs/demo-overview.mp4) · [Full Anniversary Walkthrough (76s)](https://writeze.github.io/digital-greeting-card/docs/demo-anniversary.mp4)

| Floating Studio & Clawd Menu | Minimal Mode (`?minimal=1`) |
|---|---|
| ![Studio and Clawd Menu](docs/preview-studio.jpg) | ![Minimal Mode](docs/preview-minimal.jpg) |

## What It Is

A front-end web card template split cleanly into three layers (**Engine + Themes + Content**):

- **No 3D setup needed**: Curved pages, pop-up hinges, desk lighting, mouse/trackpad/touch gestures, and Web Audio synthesis are all built into `src/`.
- **Edit one file for your story**: Names, text, photos, character cutouts, foldable calendar date, color theme, and finale tune all live in `content/*.js`.
- **Single-file offline HTML export**: One click in the studio packs everything into a 9–12 MB `.html` file. Fonts and sounds are inside it, so it works offline. Send the file directly or host it on any static site.

## Seasonal Editions & Personal Concepts

Beyond fixed templates, themes, desks, falling particles, and sticker packs can be mixed freely for seasonal gifts or your own personal concepts:

- **Christmas Edition (`?theme=christmas&stickers=christmas`)**: Pine green cloth cover with gold foil, falling snow, dark walnut desk, red-and-green bunting, plus 3 illustrated Christmas stickers (mini tree, hot cocoa, golden jingle bell).
- **Lunar New Year Edition (`?theme=newyear&stickers=newyear`)**: Festive red-and-gold cloth cover with golden sparkles and 3 illustrated New Year stickers (lantern, lucky envelope, tangerines).
- **Minimal Mode (`?minimal=1`) & Selective Accessories**: Toggle off desk tape rolls, top bunting flags, desk mascot, falling particles, and default page stickers individually for a calm, uncluttered desk—or place individual stickers onto the current spread and drag them directly on the page to pin their spot inside [studio.html](https://writeze.github.io/digital-greeting-card/studio.html?lang=en).
- **Holographic stickers and a gold foil cover (on by default)**: Page stickers are holographic film, and the cover lettering, frame and ornaments are gold foil. The shine follows only the viewing angle, the pointer and the tilt of the phone, so nothing flickers on its own. Stickers peel up from a corner: put one down gently and it stays there, throw it and it flies off. For the older flat printed stickers, add `?stickers=classic` or set `stickerPack: 'classic'` in the content file.
- **An envelope and a sticker sheet on the desk**: Tap the envelope and it opens; the letter carries the name from the cover. Next to it is a sheet of eight holographic stickers. Drag one onto a page, or tap it and it finds an empty spot. What the reader sticks in is remembered on their own device.
- **Custom Sticker Packs & Live Studio**: Switch between 8 built-in illustrated sticker packs (Christmas, New Year, Birthday, Cozy, plus Spring, Summer, Autumn and Travel to pair with the matching themes, e.g. `?theme=spring&stickers=spring`) or upload your own PNG/WebP/SVG stickers (or paste image URLs from free asset sites) right in [studio.html](https://writeze.github.io/digital-greeting-card/studio.html?lang=en)—they automatically get crisp white die-cut paper edges.
- **Personal Concept Ideas**: Turn it into a couple's inside-joke archive, a pet's annual keynote report, a travel Polaroid log, or a mini portfolio booklet.

## Nine Books to Start From

| Book | For | Theme | Music box |
|---|---|---|---|
| `anniversary-en` / `anniversary` | A first year together (English / Chinese) | Christmas pine | Original anniversary tune |
| `birthday-en` / `birthday` | A friend's birthday (English / Chinese) | Summer lake blue / Travel indigo | Happy Birthday |
| `christmas-en` / `christmas` | Christmas (English / Chinese) | Christmas pine | Silent Night / Jingle Bells |
| `newyear` | Going home for Lunar New Year; the calendar circles the next one by itself (Chinese) | New Year red | Original New Year tune |
| `graduation` | Four years at the same desk (Chinese) | Spring olive | Auld Lang Syne |
| `thanks` | A thank-you to a teacher (Chinese) | Autumn terracotta | Original anniversary tune |

People and stories are made up and the characters are original illustrations, so there is no personal data in them. The files are in `content/`, with a length limit next to every line.

## Make One and Send It

1. Open the [studio](https://writeze.github.io/digital-greeting-card/studio.html?lang=en), pick a book, and change the words, photos and stickers with a live preview. Your draft stays in your own browser.
2. In **Send**, choose how it opens:
   - **Open on a date**: until then only an envelope and a countdown show. It goes by the clock on the reader's device.
   - **Passphrase**: encrypts the whole book (PBKDF2 + AES-GCM). There is no back door: lose the passphrase and it cannot be opened, and a short one can be guessed. A book with a date but no passphrase is not encrypted, so a technical reader could look early.
   - **Write back**: after the last page the reader can write a few words, drawn as a matching postcard to save and send you. You can turn it off.
3. **Export one file** gives you a 9–12 MB HTML with your photos and sounds inside. It opens offline. If you did not upload photos, a copied link or QR code works too.

Devices that cannot draw 3D switch to a picture edition. Add `?plain` to open that directly; it also prints as a paper booklet.

If you build with an AI coding assistant, have it read [AGENTS.en.md](AGENTS.en.md) first. It asks whether you want the quick path or a custom build and suggests 2–3 directions. Every replaceable field is listed in [docs/en/fields.md](docs/en/fields.md); style keywords, palettes and reference sites are in [docs/en/style-guide.md](docs/en/style-guide.md).

## Claude Plugin

This repository is also a Claude plugin. Install it in Claude Code:

```
/plugin install digital-greeting-card --marketplace writeze/digital-greeting-card
```

Then ask Claude for a birthday or anniversary card. The plugin is in [plugin/](plugin/): it carries its own copy of the template, which `sh tools/sync-plugin.sh` refreshes after changes here. See [plugin/README.md](plugin/README.md) for what it runs.

## What You Can Change

| Part | Where | Options |
|---|---|---|
| **Text & Story** | `content/*.js` | Foil cover text, intro note, chat lines, photo specs, 7 keynote slides, wish text, back cover & mascot lines |
| **Photos & Characters** | `assets/` + `content/*.js` | Couple/friend photo, presenter cutout, 4-pose wisher cutout; cover circle supports 2 characters, 1 character, or a photo |
| **Foldable Phone** | `pages.intro.phone` / `assets.phone` | Auto-drawn monthly calendar & countdown, or your own landscape screenshot (tap to zoom); set `null` to hide |
| **Themes** | `theme` / `themes/index.js` | 7 built-in themes (`christmas`, `newyear`, `travel`, `winter`, `spring`, `summer`, `autumn`), or copy one to make your own |
| **Audio & Tunes** | `pages.finale.tune` / `src/play.js` / `assets/sfx/` | Recorded book thump, button and bell sounds; synthesized page turns, BGM, 8-bit chiptune, laugh SFX & music box (`anniversary` / `birthday` / `christmas` / `newyear` / `auldlangsyne` / `silentnight` / your own melody) |
| **Gestures & Mobile** | `src/main.js` | Mouse, trackpad & keyboard shortcuts (`←`/`→`, `0`–`8`, `M`/`S` audio, `A` auto-flip, `F` fullscreen, `C` Clawd menu) on desktop; single-finger swipe, pinch zoom & pan on phones. Details in [docs/en/fields.md](docs/en/fields.md) |

![Mobile Portrait Demo](docs/preview-mobile.jpg)

## Local Preview

Requires Python 3 (preview), Node.js 20+, and Chrome (packing from the command line). Exporting from the studio needs none of them.

```bash
python3 tools/serve.py . 8791
```

Open <http://localhost:8791/start.html> or <http://localhost:8791/>. Useful query params:

- `?book=christmas-en` (any book in the table above)
- `?plain` — the picture edition, ready to print
- `?theme=spring` (`winter`, `christmas`, `newyear`, `spring`, `summer`, `autumn`, `travel`)
- `?slots` — marks every editable text slot with its config key

## Pack from the Command Line

```bash
npm install
npm run build -- --book=christmas-en
```

Outputs `build/christmas-en.html`. A JSON preset exported from the studio works too, with a date and a passphrase:

```bash
npm run build -- --config=my-book.json --open-at=2027-02-14T00:00:00Z --pass="your passphrase" --hint="a hint"
```

Without options it builds `anniversary` and `birthday`; `-- --all` builds every book. Share directly or host free on GitHub Pages, Cloudflare Pages, Netlify, or Vercel.

## After Changing the Code

```bash
npm test
```

```bash
npm run test:e2e
```

The first checks the books, encryption and link formats. The second goes through every book, phone size, the envelope and the studio export in a real browser, and needs Chrome. After changing `src/`, `content/` or `themes/`, run `npm run player` so the player used by the studio export (`lib/player.js`) is rebuilt.

## License

Code and built-in placeholder art are MIT licensed ([LICENSE](LICENSE)). Third-party libraries and CC0 prop credits are in [NOTICE-ASSETS.md](NOTICE-ASSETS.md).
