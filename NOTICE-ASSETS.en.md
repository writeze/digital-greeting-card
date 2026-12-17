# Asset sources and licenses

(English version of `NOTICE-ASSETS.md`.)

The code is MIT licensed (see `LICENSE`). The sources and licenses of the non-code assets are listed below.

| File | Source | License |
|---|---|---|
| `lib/three.module.js` | three.js | MIT, copyright the three.js authors |
| `assets/props/*.webp` (cake, gift, two balloons, baubles) | Photos from StockSnap.io, cut out and scaled down | CC0. The original page links were not recorded |
| `assets/characters/boy.webp`, `assets/characters/girl/*.webp` | Original picture-book placeholder characters (fictional, no real person) | MIT, same as the code |
| `assets/demo/photo.jpg` | Original picture-book placeholder photo (fictional, no real person) | MIT, same as the code |
| `assets/stickers/{christmas,newyear,birthday,cute}/*.webp` | Original holiday and theme sticker packs (Christmas, New Year, birthday, cute; 12 stickers) | MIT, same as the code |
| `assets/stickers/{spring,summer,autumn,travel}/*.webp` | Seasonal and travel sticker packs, 12 stickers. Generated in December 2026 with OpenAI image generation (through Codex) in the style of the 12 above, picked one by one, background removed, scaled to 256 px | MIT, same as the code |
| Background music, music box tunes, 8-bit music on the screen page | Synthesized in the browser with Web Audio; there are no audio files in the repository | The tunes were written for this project. The Happy Birthday melody is in the public domain |
| Clawd (the pixel crab) | Anthropic's mascot, redrawn here in pixels | This is an unofficial personal project, not affiliated with Anthropic. For commercial use, replace it with your own character |

No handwriting font is included. LXGW WenKai, under the SIL Open Font License, is recommended. Download it, convert it to WOFF2, save it as `fonts/hand.woff2`, and turn on the `handFont: 'fonts/hand.woff2'` line in `assets` in your content file.
