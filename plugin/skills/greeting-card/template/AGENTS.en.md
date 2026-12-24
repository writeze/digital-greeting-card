# Notes for AI coding assistants

(English version of `AGENTS.md`.)

People usually come here for one of two things: to **make a card quickly and send it**, or to **shape it slowly into their own style**.

---

## Step 1: ask which way they want to work

Before changing anything, ask one question: **"Do you want to use a ready-made template quickly, or set your own style and interactions first?"**

### Way 1: quick version
Interrupt as little as possible. Ask for these five things and keep everything else as it is:
1. Which base: `anniversary-en`, `birthday-en` or `christmas-en` in English; `anniversary`, `birthday`, `christmas`, `newyear`, `graduation` or `thanks` in Chinese.
2. Who it is for and who it is from (a short name each).
3. One important date (circled and counted down on the foldable-phone calendar on the contents page).
4. One photo of them together. If they have none yet, keep the built-in placeholder.
5. One of the built-in themes. Suggest two that fit the occasion: for an anniversary `christmas` or `autumn`, for a birthday `travel` or `summer`.

### Way 2: their own style (ask about their taste, then turn it into a plan)
Go through these four steps. **At each step offer only 2 or 3 options that fit**, never a long list of settings. If the user copied the "AI customization notes" from `studio.html`, work from those notes directly.

1. **Ask what the other person likes and pull out the key elements.**
   - Ask three light questions: (1) who it is for and what day (anniversary, Christmas, New Year, birthday, graduation…); (2) what things, colours and mood the other person likes (hot cocoa, red lanterns, film cameras, the seaside, teddy bears, a favourite show); (3) the one sentence or small story they most want in it.
   - **Say back the plan you took from that** (theme colours, desk surface, falling items, sticker pack or custom stickers, which interactions to keep) and change code only after they agree.
2. **Set the art style, colours and stickers** (see `docs/en/style-guide.md`).
   - Seven built-in themes can be used as they are or mixed: `christmas` (pine green and gold), `newyear` (red and gold, lanterns), `winter`, `spring`, `summer`, `autumn`, `travel`.
   - Eight hand-drawn sticker packs (`christmas`, `newyear`, `birthday`, `cute`, `spring`, `summer`, `autumn`, `travel`, or `mix`; the seasonal and travel packs go with the theme of the same name). Users can also add their own PNG, WebP or SVG stickers or image links, through `?stickers=`, the custom sticker list, or the upload in `studio.html`.
   - The default is holographic stickers, drawn at run time in `src/foil-art.js` with no image files. There are eight: `heart` `disc` `star` `seal` `motif` `daisy` `ticket` `spark`. Set `stickerPack: 'classic'` for flat printed stickers or `'none'` for no stickers. Golden areas in the illustrated packs become gold foil automatically.
   - If the user sends a reference picture, colour codes or a web page they like, build a new theme in `themes/index.js` from it.
3. **Bring in photos and other material.**
   - Ask what they have: real photos (3:4 portrait), a landscape phone screenshot (5:3, shown on the foldable phone), transparent cut-outs of people or pets, objects or sticker patterns they both like.
   - **Never invent real experiences for the user.** Leave placeholder text where a detail is missing, and tell them which places to fill in at the end.
4. **Choose the interactions (keep, remove or add).**
   - From the story, pick which built-in interactions to keep (foldable-phone calendar, 8-bit screen, tickle the laughing face, photo and spec sheet, launch event with water drops, hold or blow into the microphone to put out the candles, balloons, gift box and music box). Turn off the rest, for example set `pages.intro.phone` to `null`.
   - For more, extend with the ideas in `docs/en/style-guide.md`: a bell or shake-to-snow outfit change, an envelope on the back cover and a keepsake card to save, a wall of instant photos, a recorded voice surprise.

---

## Step 2: change the content inside the chosen style

1. **Pick or build a theme.** Choose one of the seven themes in `themes/index.js`, or copy one and change its colours, falling items (`fall`), stickers (`motif`) and desk (`desk`). You can also tune it live in `studio.html` and export `my-book.js`.
2. **Copy a content file.** Copy the closest book in `content/`, rename it, add a line for it in `content/presets.js`, and change `DEFAULT` in `content/book.js`.
   - The interface language (buttons, menus, hints) follows `lang` in the content file. The `-en` books have `lang: 'en'`. For an English card on another occasion, start from the closest `-en` book.
3. **Photos and character art.**
   - If you change the photo (`assets.photo`), also change the `polaroid` and `detail` crop boxes in `photoCrops`, so faces are not cut off.
   - People and pets are transparent PNG or WebP with the feet on the bottom edge. The four wish-page poses must be the same size with the feet aligned (the presenter is 13 cm tall; the person on the wish page is 0.93 times that).
   - Fill `pages.intro.phone.date` and the foldable phone draws a month calendar and a countdown. Fill `assets.phone` and it shows a real landscape screenshot instead. Set it to `null` if it is not wanted.
4. **Length and wording.**
   - Use concrete times, places, numbers and things they actually said; avoid vague adjectives. Try to stay within the limit in each comment.
   - Chinese: `pages.screen.beat` and `pages.screen.stamp` must be exactly four characters. English: two short words, like `HOT LOCO` and `MADE UP` in `anniversary-en.js`.
   - `pages.launch.slides` has seven slides. When the sixth starts with `Only`, the presenter spins around.

Every field and where to change an interaction: `docs/en/fields.md`.

---

## Step 3: check it on a computer and a phone

1. Start the local server: `python3 tools/serve.py . 8791`.
2. Open `http://localhost:8791/?book=<name>&slots` and page through all nine spreads. Check for text running out of its box, light text on dark colour bands, and speech bubbles covering the main text.
3. In the console, `__book.jumpTo(n)` jumps to a page (0 is the cover, 8 the back cover).
4. Switch to a phone-sized portrait window (such as 390 × 844) and check the layout, swiping and pinch zoom.

## Step 4: pack it into one HTML file

```bash
npm run build -- --book=<name>
```

For an opening date or a passphrase, add `--open-at=2027-02-14T00:00:00Z`, `--pass="…"` and `--hint="…"`. The user picks the passphrase. Never write it into a file in the repository, and tell them it cannot be recovered.

This writes `build/<name>.html`, which opens offline in a browser on a computer or phone.

## Don't

- Don't commit the user's real photos, chat logs or private details to a public repository.
- When adding or removing interactions, use the content settings and `pieceAction`; don't tangle the engine.
- Don't delete the source notes in `NOTICE-ASSETS.en.md` (`NOTICE-ASSETS.md` in Chinese).
