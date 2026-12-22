---
name: greeting-card
description: Make a 3D pop-up book greeting card that opens in a web browser, for a birthday, anniversary, Christmas, New Year, graduation or any personal occasion, and pack it into one offline HTML file to send. Use when someone wants to make a digital or web greeting card, an e-card, a pop-up book, an interactive gift page or a surprise web page for a partner, friend or family member, in any language.
---

# Pop-up greeting card

A ready-made template for a 3D pop-up book that opens in the browser on a computer or phone: nine spreads with paper pieces that stand up, a foldable-phone calendar with a countdown, a launch-event page, blowing out birthday candles, and a music box at the end. All sound is synthesized in the browser. Text, photos, characters, theme and which interactions to keep are all set in one content file.

The template is in `template/` next to this file. Never edit it there: copy it into the user's working folder first.

## 1. Copy the template

Copy the whole `template/` folder to a new folder in the user's working directory, such as `greeting-card-<name>/`. Work only in that copy from now on. Then read `AGENTS.en.md` and `docs/en/fields.md` in the copy: they list every field, its length limit and examples.

## 2. Ask how they want to work

Ask one question first: quick version, or a card in their own style?

**Quick version.** Ask only for these five things and keep everything else as it is:
1. Which base: `anniversary` (a couple's anniversary) or `birthday`.
2. Who it is for and who it is from (2 to 5 characters or one short name each).
3. One important date (shown and counted down on the phone calendar).
4. One photo of them together (3:4 portrait). If they have none yet, keep the placeholder.
5. A theme. Suggest two that fit the occasion: anniversary `christmas` or `autumn`, birthday `travel` or `summer`. All themes: `christmas`, `newyear`, `winter`, `spring`, `summer`, `autumn`, `travel`.

**Their own style.** Ask three light questions: who and what occasion; what the other person likes (things, colours, mood); one sentence or small story they most want in it. Then say back the plan you took from that (theme colours, desk, falling items, sticker pack, which interactions to keep) and wait for a yes before you change files. `docs/en/style-guide.md` has style words, palettes and ideas for extra interactions.

Do not invent real memories, dates or quotes. Leave a placeholder where a detail is missing and list those places at the end.

## 3. Fill in the content

1. Copy `content/anniversary.js` or `content/birthday.js` to `content/<name>.js`, register it in `PRESETS` in `content/book.js`, and set `DEFAULT` to it.
   - Language: the buttons, menus and hints follow `lang` in the content file. For a card in English, start from `content/anniversary-en.js` (it already has `lang: 'en'`). For an English birthday card, copy `content/birthday.js`, add `lang: 'en'` and write the text in English. For other languages, keep the Chinese interface or translate the labels in the `B.lang === 'en'` part of `src/main.js`.
2. Write the text. Keep to the length limit in each comment. Concrete details (dates, places, numbers, things they actually said) work better than adjectives. `pages.screen.beat` and `pages.screen.stamp` must be exactly four characters. `pages.launch.slides` has seven slides.
3. Photos: put the user's files in `assets/`, point `assets.photo` (and `assets.phone` for a phone screenshot) at them, and adjust the `photoCrops` boxes so faces are not cut off. Character art is a transparent PNG or WebP with the feet on the bottom edge; the four wish-page poses must be the same size.
4. To drop an interaction, set its field to `null` as `AGENTS.en.md` describes, for example `pages.intro.phone: null`.

## 4. Preview

If you can run commands and open a browser on the user's machine:

```
python3 tools/serve.py . 8791
```

Open `http://localhost:8791/?book=<name>&slots`. `?slots` outlines every text field with its name. Page through all nine spreads (`__book.jumpTo(n)` in the console, 0 is the cover, 8 the back cover) and check for text running out of its box, light text on light paper, and speech bubbles over the main text. Check a phone-sized window too (390 × 844). Stop the server when done.

If you cannot run a local server (for example in a chat without a computer), skip this step: give the user the finished folder as a zip and tell them to run the command above in it and open the address. The page uses JavaScript modules, so double-clicking `index.html` does not work; it needs the local server or a static host.

## 5. Pack it into one file (optional)

The folder already works on any static host (GitHub Pages, Netlify Drop and so on). To make a single offline HTML file to send in a chat app, the user needs Node.js and Google Chrome. Ask before installing anything, then:

```
npm install
node tools/bake.mjs --book=<name>
node tools/pack.mjs --book=<name>
```

`npm install` downloads the two pinned build tools in `package.json` (esbuild and playwright-core); no browser is downloaded, the installed Chrome is used. The result is `build/<name>.html`, about 9 MB, which opens offline on a computer or phone.

## Keep in mind

- Photos and messages are private. Do not upload them anywhere or commit them to a public repository unless the user asks.
- Keep `NOTICE-ASSETS.en.md` with the card. Clawd, the small pixel crab, is drawn after Anthropic's mascot; for commercial use, tell the user to swap it for their own character.
- Change interactions through the content settings and `pieceAction` where possible, rather than rewriting the engine in `src/`.
