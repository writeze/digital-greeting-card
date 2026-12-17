#!/bin/sh
# Copy the template from the repository root into plugin/skills/greeting-card/template/ for the Claude plugin.
# Run it after changing the engine, content, themes or assets: sh tools/sync-plugin.sh
# Only the files needed to make a book are copied, with the English docs. Demo videos, preview images and dev tools stay out.
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd)
DEST="$ROOT/plugin/skills/greeting-card/template"
rm -rf "$DEST"
mkdir -p "$DEST/tools" "$DEST/docs/en"
for f in index.html studio.html AGENTS.en.md NOTICE-ASSETS.en.md LICENSE package.json .gitignore; do
  cp "$ROOT/$f" "$DEST/$f"
done
for d in src content themes assets lib; do
  cp -R "$ROOT/$d" "$DEST/$d"
done
for f in serve.py bake.mjs pack.mjs; do
  cp "$ROOT/tools/$f" "$DEST/tools/$f"
done
cp "$ROOT/docs/en/fields.md" "$ROOT/docs/en/style-guide.md" "$DEST/docs/en/"
# The plugin is for English speakers first: open the English book by default.
sed -i.bak "s/^const DEFAULT = 'anniversary';/const DEFAULT = 'anniversary-en';/" "$DEST/content/book.js" && rm "$DEST/content/book.js.bak"
grep -q "^const DEFAULT = 'anniversary-en';" "$DEST/content/book.js"
# The plugin directory rejects system junk files.
find "$DEST" -name .DS_Store -delete
# The plugin directory requires exact versions for build dependencies.
node -e '
const fs=require("fs"),p=process.argv[1],j=JSON.parse(fs.readFileSync(p,"utf8"));
j.description="A 3D pop-up book greeting card template for birthdays and anniversaries.";
for (const k in j.devDependencies) j.devDependencies[k]=j.devDependencies[k].replace(/^[\^~]/,"");
fs.writeFileSync(p,JSON.stringify(j,null,2)+"\n");' "$DEST/package.json"
echo "Synced to $DEST"
