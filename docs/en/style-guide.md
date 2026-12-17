# Styles, colours, interactions and resources

(English version of the Chinese guide in `docs/`.)

There are two ways to make your own pop-up book: **quick** (change the names, the date, the photo and the colours, and pack it in a few minutes) or **custom** (set a style and palette first, add real photos and chat screenshots, then pick the interactions to keep or add). Below are common combinations by occasion, style words, palettes, ways to ask for interactions, and free resources.

---

## 1. A starting point by occasion

| Occasion | Two common art styles | Palette | Interactions to keep first |
|---|---|---|---|
| **Couple's anniversary** | Picture-book gouache / instant film | Mulled-wine Christmas, midnight blue and gold | Foldable-phone calendar, first photo together, candles, original music box tune |
| **Birthday for a friend or family** | Retro pixel / comic stickers | Nautical travel, sea-salt soda | 8-bit chat screen, tickle the laughing face, birthday launch event, candles, Happy Birthday music box |
| **Long distance or a trip** | Pen line art / film album | Nautical travel, caramel maple | Foldable-phone countdown, route on the photo page, numbers on the launch slides |
| **Graduation, thanks or New Year** | Japanese washi / layered paper cut | Matcha and cherry spring, butter avocado | Photo spec sheet, wish page, note on the back cover (the inside-joke page can go) |

---

## 2. Style words (pick or mix)

| Style | Words to use | Falling items / stickers / desk | Feel |
|---|---|---|---|
| **Picture-book gouache** (built-in default) | Picture book, gouache texture, coloured pencil outlines, warm light, handmade pop-up book | Snow / petals, holly / flowers, light or dark wood desk | Warm, easy to look at |
| **Retro pixel** | Retro pixel art, 8-bit, muted pixel palette, handheld console screen | Pixel snow / stars, pixel hearts, navy cutting mat | Playful, matches the screen page |
| **Line art** | Pen line art, light watercolour, sketchbook paper, handwritten notes | Paper planes / leaves, stamps / tickets, green gingham | Light, like a travel journal |
| **Instant film** | 35 mm grain, warm light leaks, white instant-photo borders, date stamps | Small stars / leaves, tape / pins, dark wood desk | Nostalgic; best with real photos |
| **Layered paper cut** | Stacked card, white cut edges, fold lines, soft shadows, paper puppets | Paper snowflakes / stars, geometric scraps, light blue or yellow gingham | Handmade; suits the 3D pages |
| **Neon** | Dark navy, neon outlines, holographic gradients, highlight lines, poster look | Glowing bubbles / stars, geometric badges, navy cutting mat | Modern; for music or tech themes |
| **Japanese washi** | Linen cloth, lots of white space, muted colours, serif type | A few petals / leaves (or `none`), plain seal stamps, green gingham | Quiet, restrained |
| **Comic stickers** | Thick black outlines, halftone dots, bold colour blocks, speech bubbles, emoji stickers | Confetti / stars, speech-bubble stickers, yellow gingham | Lively; good with the inside-joke page |

---

## 3. Palettes (copy into `themes/index.js`)

A simple rule: one main cover colour, one soft paper colour, one brighter accent.

| Name | Cover cloth (`cloth`) | Cover dark (`dark`) | Paper (`paper`) | Band / accent (`band`) | Good for |
|---|---|---|---|---|---|
| **Mulled-wine Christmas** (built-in `christmas`) | `#b3262e` | `#4a0f14` | `#fbf1e1` | `#2f6b4f` / `#e0b050` | Christmas Eve, winter anniversaries |
| **Nautical travel** (built-in `travel`) | `#2f5d7c` | `#10283a` | `#f6ecd9` | `#e07a4a` / `#f2c14e` | Long distance, travel, friends' birthdays |
| **Strawberry cream winter** (built-in `winter`) | `#f0a5b3` | `#7a3a48` | `#fdf0d3` | `#9ccbe9` / `#ffd36a` | Gentle winter, birthdays |
| **Matcha and cherry spring** (built-in `spring`) | `#9cc39a` | `#3e5a3a` | `#fbf6e6` | `#f5aebd` / `#fde7a0` | Spring, graduation |
| **Sea-salt soda summer** (built-in `summer`) | `#3f9cc2` | `#123e52` | `#fff6e0` | `#ffd36a` / `#ff7a6a` | Summer, the seaside |
| **Caramel maple autumn** (built-in `autumn`) | `#c2672f` | `#5a2a10` | `#fbefdc` | `#d9733a` / `#a9c48a` | Autumn, everyday memories |
| **Midnight blue and gold** (to build) | `#1c2841` | `#0b1220` | `#f7f2e8` | `#d4a853` / `#4a6fa5` | Cinematic, anniversaries, New Year |
| **Butter avocado** (to build) | `#7a9a7e` | `#2e4030` | `#faf6ed` | `#e8b86d` / `#d97c64` | Everyday journal, film style |
| **Lavender dusk** (to build) | `#6f5e8c` | `#2d2240` | `#f7f3fa` | `#e5a4b8` / `#f2d08a` | Night scenes, anniversaries |
| **Neon** (to build) | `#1f1b3a` | `#0d0a1f` | `#f1f0f8` | `#ff4d94` / `#38e8d6` | Cyber, music or game themes |

---

## 4. Interactions and how to ask for them

### Built in (keep, change, or turn off)

| Interaction | Page | You can say |
|---|---|---|
| **Cover window and little character** | Cover | "Put our photo in the window (`window: 'photo'`) and replace the crab with our cat." |
| **Foldable phone** | Contents | "Circle May 20 and count down to it" / "Show `assets/my/chat.png` on the screen" / "No phone, turn `phone` off." |
| **Peel-off stickers that slide with gravity** | Contents and other pages | "Use cherry blossom / paper plane stickers; tilt the phone and they slide." |
| **8-bit chat screen** | NO.1 | "Change the four chat lines to things we always say; tapping the screen drops 'LET'S GO', and the stamp says 'JUST GO'." |
| **Tickle the laughing face** | NO.2 | "Keep it, and at 10 and 20 laughs show our own jokes." |
| **Instant photo and spec sheet** | NO.3 | "Use our real photo; on the left write the date, place and a small thing from that day; tap for the large view." |
| **Launch event and liquid water drops** | NO.4 | "Turn the seven slides into our year in numbers, use our own character as the presenter, keep the spin on slide 6 and the water drops." |
| **Hold or blow out the candles** | NO.5 | "Keep blowing and holding the cake, put a character with four poses beside it, and after the candles go out show our promise for next year." |
| **Balloons, gift box and music box** | NO.6 | "Keep popping balloons and the confetti gift; end with the original anniversary tune (or Happy Birthday, or write a new tune)." |

### More you can add

Hand these ideas to the AI assistant:

- **Bell / shake for snow and a new outfit**: "Add a bell in the top right; shaking the phone also rings it; snow or petals fall and the little character changes outfit."
- **Letter on the back cover and a keepsake card**: "Add an envelope on the back cover that opens to a long letter, and a button that saves the cover and date as an image."
- **Wall of instant photos**: "Make the photo page three instant photos you can tap through, or flip to see the date on the back."
- **Voice surprise**: "Replace the sound on the screen page or the last page with a 5-second recording of my voice, packed into the single file."
- **Shorter book**: "Only four pages: cover, foldable-phone calendar, photo, candles. Drop the rest."

---

## 5. Using real photos and your own material

1. **Real photo (`assets.photo`)**: 3:4 portrait (about 1200 × 1600). After swapping, adjust `polaroid` and `detail` in `photoCrops` so faces are centred. Instant film or picture-book themes suit it.
2. **Phone screenshot (`assets.phone`)**: landscape, about 5:3 (a chat, a map route, a playlist or a calendar). It goes on the 3D foldable phone and opens in the large view.
3. **People, pets or drawings (`assets.presenter`, `assets.wisher`)**: transparent PNG or WebP, feet on the bottom edge. The engine adds a white cut-paper edge. With one picture for the wish page, use it for all four poses.
4. **Privacy**: a version with real photos and chats should only be packed locally or hosted privately. Don't push it to a public repository.

---

## 6. Example requests for an AI assistant

- **Quick**: "Read `AGENTS.en.md` first. Quick version: start from the anniversary book, it's for Ann, from Ben, our anniversary is October 1, Christmas theme, the photo is `assets/my/us.jpg`, then pack it into one HTML file."
- **Custom, with photos and interactions**: "Read `AGENTS.en.md` first. I want an anniversary card in instant-film style with the midnight blue and gold palette. I added one real photo and one landscape chat screenshot for the phone. Keep the large photo view, candles and music box, drop the inside-joke page, and add a letter that opens on the back cover."
- **Custom, pixel pet version**: "Read `AGENTS.en.md` first. Make a birthday card in retro pixel style with the sea-salt soda palette. The main character is our cat, the stickers are fish snacks and stars, and keep the 8-bit screen, the laughing face and the Happy Birthday music box."

---

## 7. Palettes, inspiration and free resources

### Colour
- **Coolors**: <https://coolors.co/> — generate and lock palettes, copy the codes.
- **Color Hunt**: <https://colorhunt.co/> — four-colour palettes by mood: retro, pastel, summer, neon, warm.
- **Chinese colours**: <https://www.zhongguose.com/> — traditional Chinese colour names and codes.
- **NIPPON COLORS**: <https://nipponcolors.com/> — traditional Japanese colours, good for washi, picture-book and journal styles.

### Inspiration
- **Dribbble**: <https://dribbble.com/> — search `pop-up book`, `editorial illustration`, `pixel art`, `scrapbook`.
- **Behance**: <https://www.behance.net/> — full picture-book, paper-craft and graphic design projects.
- **Are.na**: <https://www.are.na/> — restrained mood boards for type and colour.
- **Pinterest**: <https://www.pinterest.com/> — journal collages, card designs, pixel characters, colour pairs.

### Free and open fonts and assets
- **LXGW WenKai (OFL)**: <https://github.com/lxgw/LxgwWenKai> — the handwritten Chinese title font this project recommends.
- **Google Fonts**: <https://fonts.google.com/> — free open fonts for many languages.
- **Kenney Assets (CC0)**: <https://kenney.nl/assets> — free pixel, paper-craft and UI assets, commercial use allowed.
- **Lucide Icons (ISC)**: <https://lucide.dev/> — clean open line icons.
- **Freesound**: <https://freesound.org/> — free sound effects; filter by `Creative Commons 0` for open-source projects.
