# Asset sources and licenses

(English version of `NOTICE-ASSETS.md`.)

The code is MIT licensed (see `LICENSE`). The sources and licenses of the non-code assets are listed below.

| File | Source | License |
|---|---|---|
| `lib/three.module.js` | three.js | MIT, copyright the three.js authors |
| `assets/props/*.webp` (cake, gift, two balloons, baubles) | Photos from StockSnap.io, cut out and scaled down | CC0. The original page links were not recorded |
| `assets/characters/boy.webp`, `assets/characters/girl/*.webp` | Original picture-book placeholder characters (fictional, no real person) | MIT, same as the code |
| `assets/demo/photo.jpg` | Original picture-book placeholder photo (fictional, no real person) | MIT, same as the code |
| `assets/vista/*.webp` (snowy mountain and meadow) | Modelled procedurally and rendered in Blender for this project, with no outside models or textures | MIT, same as the code |
| `assets/clawd/*.webp` (Clawd with a cape) | Modelled and rendered in Blender for this project; the character belongs to Anthropic, see the Clawd row below | Personal, non-commercial display only |
| `assets/late.webp` and pictures ending in `-s` (small versions shown while the book opens) | Scaled down from the pictures listed on this page, by `tools/late.mjs` | Same as each original |
| `assets/cover/window.webp`, `window-s.webp` (the moonlit paper-cut scene in the cover) | Made by the author with Midjourney, cropped and compressed | Free to use with this project; AI-generated pictures are not protected by copyright in some places |
| `assets/cover/christmas-en-*.webp` | The leather, gilt lettering, brass and window frame of the cover, drawn ahead of time by `tools/skin.mjs`. The scene inside the window is the file in the row above | MIT, same as the code |
| `assets/stickers/{christmas,newyear,birthday,cute}/*.webp` | Original holiday and theme sticker packs (Christmas, New Year, birthday, cute; 12 stickers) | MIT, same as the code |
| `assets/stickers/{spring,summer,autumn,travel}/*.webp` | Seasonal and travel sticker packs, 12 stickers. Generated in December 2026 with OpenAI image generation (through Codex) in the style of the 12 above, picked one by one, background removed, scaled to 256 px | MIT, same as the code |
| `assets/sfx/thump-*.mp3`, `land-*.mp3` | Kenney, Impact Sounds <https://kenney.nl/assets/impact-sounds>, trimmed, levelled and converted to MP3 | CC0 |
| `assets/sfx/tick.mp3`, `on.mp3`, `off.mp3` | Kenney, UI Audio <https://kenney.nl/assets/ui-audio>, same processing | CC0 |
| `assets/sfx/triangle.mp3` | Freesound, cabled_mess <https://freesound.org/people/cabled_mess/sounds/349504/>, same processing | CC0 |
| `assets/sfx/ding.mp3` | Freesound, LegitCheese <https://freesound.org/people/LegitCheese/sounds/571513/>, same processing | CC0 |
| Paper sounds when pages turn, background music, music box tunes, 8-bit music on the screen page | Synthesized in the browser with Web Audio, no audio files | The anniversary and New Year tunes were written for this project. The melodies of *Happy Birthday*, *Jingle Bells*, *Silent Night* and *Auld Lang Syne* are in the public domain |
| `docs/demo-duo.mp4`, `demo-iphone.mp4`, `demo-hero.mp4`, `demo-flip.gif`, `intro-zh.mp4`, `intro-en.mp4` and their cover pictures | Recorded by this project in the simulator, with phone frames drawn for it. The music is the book's own music box playing Silent Night and Jingle Bells (public domain) | MIT, same as the code; for Clawd see the next row |
| Clawd (the pixel crab) | Anthropic's mascot, redrawn here in pixels | This is an unofficial personal project, not affiliated with Anthropic. For commercial use, replace it with your own character |

No handwriting font is included. LXGW WenKai, under the SIL Open Font License, is recommended. Download it, convert it to WOFF2, save it as `fonts/hand.woff2`, and turn on the `handFont: 'fonts/hand.woff2'` line in `assets` in your content file.
