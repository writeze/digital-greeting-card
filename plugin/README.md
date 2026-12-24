# Pop-up Greeting Card

A Claude plugin that makes a 3D pop-up book greeting card for a birthday, anniversary, Christmas, New Year or any other occasion. The card opens in a browser on a computer or phone, and can be packed into one offline HTML file to send.

Live demo: <https://writeze.github.io/digital-greeting-card/start.html>

## What you get

- Nine spreads with paper pieces that stand up as the page opens, a foldable-phone calendar with a countdown, a pixel chat screen, a photo page, a little launch-event page, candles you blow out by holding or into the microphone, and a music box at the end.
- Seven themes (`christmas`, `newyear`, `winter`, `spring`, `summer`, `autumn`, `travel`) and eight sticker packs.
- Nine example books with made-up stories: anniversary, birthday and Christmas in English and Chinese, and New Year, graduation and thank-you in Chinese.
- An optional opening date, passphrase and reply postcard, and a picture edition for devices without 3D.

## Install

In Claude Code:

```
/plugin install digital-greeting-card --marketplace writeze/digital-greeting-card
```

## How to use

Ask Claude something like:

- "Make a birthday card for my sister, her birthday is March 3."
- "I want a pop-up book for our first anniversary, Christmas style."

Claude copies the template into your folder, then asks either five quick questions (who it is for, who it is from, a date, a photo, a theme) or a few questions about your own style. It fills in the content, previews it, and can pack it into one HTML file.

## What the plugin runs and sends

- The template is included in the plugin. Nothing is downloaded to make the card.
- Preview: `python3 tools/serve.py`, a small static file server on `localhost`, started only while you preview.
- Packing into one file (optional, Claude asks first): `npm install` installs three pinned packages from `package.json` (esbuild 0.28.2, playwright-core 1.66.1 and three 0.188.0), then two local scripts render the pages with your installed Chrome and write `build/<name>.html`.
- The card itself makes no network requests, unless you add a sticker by web link. Fonts fall back to system fonts, and the recorded sounds are inside the card. The microphone is used only on the candle page, only after you allow it, and the sound never leaves the page.
- Your photos and text stay in your folder. The plugin sends no data anywhere and has no hooks or MCP servers.

## License

Code is MIT (see `LICENSE`). Asset sources and licenses are listed in `skills/greeting-card/template/NOTICE-ASSETS.en.md`. Clawd, the pixel crab in the template, is redrawn after Anthropic's mascot; this is an unofficial personal project, not affiliated with Anthropic. Replace Clawd with your own character for commercial use.

Source: <https://github.com/writeze/digital-greeting-card>
