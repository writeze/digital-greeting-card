# Digital Greeting Card · 数字贺卡

<p align="center">
  <a href="README.md">简体中文</a> · <b>English</b> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

An open-source **3D interactive pop-up book digital greeting card** template for desktop and mobile browsers. Turn pages with realistic paper physics, pop-up mechanics, dynamic lighting, a tent-folding calendar phone, and real-time synthesized Web Audio sound effects & music-box melodies.

| Anniversary Template (Christmas Theme) | Birthday Template (Travel Theme) |
|---|---|
| ![Anniversary Preview](docs/preview-anniversary.jpg) | ![Birthday Preview](docs/preview-birthday.jpg) |

## What It Is

A pure front-end digital greeting card built with a clean three-layer separation (**Engine + Themes + Content**):

- **Zero 3D boilerplate**: Page-turn physics, curved paper sheets, pop-up hinges, desk lighting, mouse/trackpad/touch gestures, and Web Audio synthesis are all built into `src/`.
- **Edit one config file to make a new book**: Names, stories, photos, character illustrations, foldable calendar date, color theme, and finale music-box tune all live in a single content module.
- **Single-file offline HTML export**: Bake and pack everything into one self-contained ~8 MB `.html` file—no external fonts or audio dependencies, opens offline on both desktop and mobile browsers.

## What You Can Build

- **Anniversary Card** (`content/anniversary.js`): Foldable anniversary calendar with live countdown, 8-bit chat meme, Polaroid & spec sheet, keynote slides with interactive water droplets, blow-out birthday/anniversary candles, confetti gift box, and an original music-box tune.
- **Birthday Card** (`content/birthday.js`): Ready-to-use birthday story template with birthday countdown calendar, inside-joke interaction, microphone/long-press candle blowing, and synthesized *Happy Birthday* music box.
- **Any Personal Digital Keepsake**: Easily adapt themes, characters, and interactions for graduation, New Year, travel logs, or mini portfolios.

Both built-in demos use **completely fictional stories** and **original storybook-style placeholder characters** with zero personal data.

## Core Philosophy: Establish Your Style First

The built-in storybook characters, themes, and 9 interactive spreads are polished placeholders meant to inspire—not lock you in:

1. **Choose your visual direction first**: Warm picture-book gouache, retro pixel art, film photography, or minimalist scrapbook? Pick one of the 6 built-in themes or duplicate one to create your own palette and falling particles.
2. **Swap in personal elements consistently**: Replace copy, photos, character cutouts (supporting 4 interactive poses on the wish page), calendar date or custom phone screenshot, stickers, and tunes within your chosen style.
3. **Add or remove interactions freely**: Turn off optional props you don't need (e.g., set `pages.intro.phone` to `null` to omit the foldable phone), or extend actions cleanly via `docs/可替换清单.md`.

Using an AI coding assistant? Point it to [AGENTS.md](AGENTS.md) first—it will ask about your preferred art style and elements before customizing and packing your book. For diverse style keywords (gouache, pixel art, ink sketch, film Polaroid, papercraft, neon, minimal washi, pop comic), color palettes, and curated design/font/asset websites, see [docs/风格与配色参考.md](docs/风格与配色参考.md).

## What Can Be Customized

| Layer | Where to Edit | Examples |
|---|---|---|
| **Copy & Story** | `content/*.js` | Foil cover text, intro note, chat bubbles, photo specs, 7 keynote slides, wish text, back cover & mascot lines |
| **Photos & Characters** | `assets/` + `content/*.js` | Swap couple/friend photo, presenter cutout, 4-pose wisher cutout; cover circle supports 2 characters, 1 character, or photo |
| **Foldable Phone** | `pages.intro.phone` / `assets.phone` | Auto-rendered monthly calendar with red circle & live countdown, or your own landscape screenshot (tap to zoom) |
| **Themes** | `theme` / `themes/index.js` | 6 built-in themes: `christmas`, `travel`, `winter`, `spring`, `summer`, `autumn` (cover cloth, paper colors, falling particles, stickers, desk & bunting) |
| **Audio & Tunes** | `pages.finale.tune` / `src/play.js` | Real-time Web Audio BGM, 8-bit chiptune, laugh synth & music box (`anniversary` original / `birthday` / custom melody) |
| **Gestures & Mobile** | `src/main.js` | Desktop mouse & trackpad gestures + mobile single-finger swipe, two-finger pinch zoom & pan, mic blow or press-and-hold fallback |

![Mobile Portrait Preview](docs/preview-mobile.jpg)

## Local Preview

Requirements: Python 3 (local preview), Node.js 18+, and Chrome (for baking).

```bash
python3 tools/serve.py . 8791
```

Open <http://localhost:8791/start.html> for the showcase index, or <http://localhost:8791/> to flip the book directly. Supported query parameters:

- `?book=anniversary` or `?book=birthday` — switch template
- `?theme=spring` — preview any theme (`winter`, `christmas`, `spring`, `summer`, `autumn`, `travel`)
- `?slots` — highlight every editable text field with its config key

Example: <http://localhost:8791/?book=birthday&theme=summer&slots>

## Pack into a Single Offline HTML

```bash
npm install
node tools/bake.mjs --book=anniversary
node tools/pack.mjs --book=anniversary
```

Outputs `build/anniversary.html` (use `--book=birthday` for the birthday edition, or `npm run build` for both). Share the file directly or host it for free on GitHub Pages, Cloudflare Pages, Netlify, or Vercel.

## License

Code and built-in placeholder character/photo art are licensed under MIT ([LICENSE](LICENSE)). See [NOTICE-ASSETS.md](NOTICE-ASSETS.md) for third-party libraries and CC0 prop credits.
