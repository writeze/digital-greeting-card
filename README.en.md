# Digital Greeting Card · 数字贺卡

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0071e3)](https://writeze.github.io/digital-greeting-card/start.html?lang=en)
[![CI](https://github.com/writeze/digital-greeting-card/actions/workflows/ci.yml/badge.svg)](https://github.com/writeze/digital-greeting-card/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/writeze/digital-greeting-card)](https://github.com/writeze/digital-greeting-card/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

<p align="center">
  <a href="README.md">简体中文</a> · <b>English</b> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

An open-source 3D pop-up book greeting card that runs right in desktop and mobile browsers. Each spread pops up with paper physics, dynamic lighting, a tent-folding calendar phone, and sound effects and music-box tunes, part recorded and part synthesized in the browser.

- **Live Overview & Demos**: <https://writeze.github.io/digital-greeting-card/start.html?lang=en>
- **Live Customizer Studio (Edit every spread, drag-to-pin stickers, Minimal Mode, Clawd Menu, zero-code share links & offline mobile QR code)**: <https://writeze.github.io/digital-greeting-card/studio.html?lang=en>
- **Direct Links**: [English 3D Book](https://writeze.github.io/digital-greeting-card/?lang=en) · [Minimal Mode](https://writeze.github.io/digital-greeting-card/?theme=winter&desk=oak&minimal=1&lang=en) · [Christmas Edition](https://writeze.github.io/digital-greeting-card/?theme=christmas&stickers=christmas&lang=en) · [Lunar New Year](https://writeze.github.io/digital-greeting-card/?theme=newyear&stickers=newyear&lang=en)
- **Full Videos**: [Overview & Mobile Touch (48s)](https://writeze.github.io/digital-greeting-card/docs/demo-overview.mp4) · [Full Anniversary Walkthrough (76s)](https://writeze.github.io/digital-greeting-card/docs/demo-anniversary.mp4)

<p align="center">
  <img src="docs/demo-flip.gif" alt="3D Pop-up Book Interactive Preview" width="720" />
</p>

| Floating Studio & Clawd Menu | Minimal Mode (`?minimal=1`) |
|---|---|
| ![Studio and Clawd Menu](docs/preview-studio.jpg) | ![Minimal Mode](docs/preview-minimal.jpg) |

## What It Is

A front-end web card template split cleanly into three layers (**Engine + Themes + Content**):

- **No 3D setup needed**: Curved pages, pop-up hinges, desk lighting, mouse/trackpad/touch gestures, and Web Audio synthesis are all built into `src/`.
- **Edit one file for your story**: Names, text, photos, character cutouts, foldable calendar date, color theme, and finale tune all live in `content/*.js`.
- **Single-file offline HTML export**: Pack everything into one ~9 MB `.html` file. Fonts and sounds are inside it, so it works offline. Send the file directly or host it on any static site.

## Seasonal Editions & Personal Concepts

Beyond fixed templates, themes, desks, falling particles, and sticker packs can be mixed freely for seasonal gifts or your own personal concepts:

- **Christmas Edition (`?theme=christmas&stickers=christmas`)**: Pine green cloth cover with gold foil, falling snow, dark walnut desk, red-and-green bunting, plus 3 illustrated Christmas stickers (mini tree, hot cocoa, golden jingle bell).
- **Lunar New Year Edition (`?theme=newyear&stickers=newyear`)**: Festive red-and-gold cloth cover with golden sparkles and 3 illustrated New Year stickers (lantern, lucky envelope, tangerines).
- **Minimal Mode (`?minimal=1`) & Selective Accessories**: Toggle off desk tape rolls, top bunting flags, desk mascot, falling particles, and default page stickers individually for a calm, uncluttered desk—or place individual stickers onto the current spread and drag them directly on the page to pin their spot inside [studio.html](https://writeze.github.io/digital-greeting-card/studio.html?lang=en).
- **Holographic stickers and a gold foil cover (on by default)**: Page stickers are holographic film, and the cover lettering, frame and ornaments are gold foil. The shine follows only the viewing angle, the pointer and the tilt of the phone, so nothing flickers on its own. Stickers peel up from a corner: put one down gently and it stays there, throw it and it flies off. For the older flat printed stickers, add `?stickers=classic` or set `stickerPack: 'classic'` in the content file.
- **An envelope and a sticker sheet on the desk**: Tap the envelope and it opens; the letter carries the name from the cover. Next to it is a sheet of eight holographic stickers. Drag one onto a page, or tap it and it finds an empty spot. What the reader sticks in is remembered on their own device.
- **Custom Sticker Packs & Live Studio**: Switch between 8 built-in illustrated sticker packs (Christmas, New Year, Birthday, Cozy, plus Spring, Summer, Autumn and Travel to pair with the matching themes, e.g. `?theme=spring&stickers=spring`) or upload your own PNG/WebP/SVG stickers (or paste image URLs from free asset sites) right in [studio.html](https://writeze.github.io/digital-greeting-card/studio.html?lang=en)—they automatically get crisp white die-cut paper edges.
- **Personal Concept Ideas**: Turn it into a couple's inside-joke archive, a pet's annual keynote report, a travel Polaroid log, or a mini portfolio booklet.

## What You Can Make

- **Anniversary Card** (`content/anniversary.js`): Foldable calendar with live countdown, 8-bit chat gag, Polaroid & spec sheet, keynote slides with water droplets, blow-out candles, gift confetti, and an original music-box tune.
- **Birthday Card** (`content/birthday.js`): Birthday countdown calendar, inside-joke interaction, microphone or press-and-hold candle blowing, and synthesized *Happy Birthday* music box.
- **Other Keepsakes**: Graduation books, New Year cards, travel recaps, or mini portfolios.

Both demos use fictional stories and original illustrated placeholder characters, with zero personal data.

## Two Ways to Use It: Quick Path or Custom Build

- **Quick Path**: Pick Anniversary or Birthday, swap the name, date, 1 photo, a few lines, and a built-in theme, then pack and send.
- **Custom Build**: Start from the style and palette you like (picture-book, pixel art, ink sketch, film Polaroid, papercraft, neon, minimal washi, comic), bring in real photos, phone screenshots, or character/pet cutouts, and keep, remove, or add interactions (such as shake-to-snow, envelope letter + keepsake download, multi-photo Polaroids, or voice clips).

If you build with an AI coding assistant, have it read [AGENTS.en.md](AGENTS.en.md) first—it will ask whether you want the quick path or a custom build and suggest 2–3 fitting directions. Every replaceable field is listed in [docs/en/fields.md](docs/en/fields.md); style keywords, color palettes, interaction prompts, and reference sites are in [docs/en/style-guide.md](docs/en/style-guide.md).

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
| **Audio & Tunes** | `pages.finale.tune` / `src/play.js` / `assets/sfx/` | Recorded book thump, button and bell sounds; synthesized page turns, BGM, 8-bit chiptune, laugh SFX & music box (`anniversary` / `birthday` / custom melody) |
| **Gestures & Mobile** | `src/main.js` | Mouse, trackpad & keyboard shortcuts (`←`/`→`, `0`–`8`, `M`/`S` audio, `A` auto-flip, `F` fullscreen, `C` Clawd menu) on desktop; single-finger swipe, pinch zoom & pan on phones. Details in [docs/可替换清单.md](docs/可替换清单.md) |

![Mobile Portrait Demo](docs/preview-mobile.jpg)

## Local Preview

Requires Python 3 (preview), Node.js 18+, and Chrome (packing).

```bash
python3 tools/serve.py . 8791
```

Open <http://localhost:8791/start.html> or <http://localhost:8791/>. Useful query params:

- `?book=anniversary` or `?book=birthday`
- `?theme=spring` (`winter`, `christmas`, `spring`, `summer`, `autumn`, `travel`)
- `?slots` — marks every editable text slot with its config key

## Pack into One Offline HTML

```bash
npm install
node tools/bake.mjs --book=anniversary
node tools/pack.mjs --book=anniversary
```

Outputs `build/anniversary.html` (or `--book=birthday`, or `npm run build` for both). Share directly or host free on GitHub Pages, Cloudflare Pages, Netlify, or Vercel.

## License

Code and built-in placeholder art are MIT licensed ([LICENSE](LICENSE)). Third-party libraries and CC0 prop credits are in [NOTICE-ASSETS.md](NOTICE-ASSETS.md).
