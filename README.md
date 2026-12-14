# WhichOne

Which one is cheaper? Type the size and price of two or more products and WhichOne shows the best buy, plus how much more each of the others costs as a percentage.

Live: https://chester853.github.io/whichone/

On iPhone, open the link in Safari, tap **Share**, then **Add to Home Screen**. It works offline after the first visit.

## Run the tests

Needs [Node.js](https://nodejs.org/) 20 or later. There's nothing to install.

```bash
node --test
```

## Preview on your computer

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000/.

The app caches itself for offline use, so after you edit a file the browser may still show the old version. Hard-reload, or in DevTools go to Application → Service Workers and tick **Update on reload**.

## Publish a change

1. Open `sw.js` and bump the version: `whichone-v1` → `whichone-v2`. **Do this on every change**, or phones keep the old copy.
2. Commit and push to `main`:
   ```bash
   git add -A
   git commit -m "describe your change"
   git push
   ```
3. GitHub Pages updates within a minute or two. On the phone, close the app and open it again. It may take two opens before the new version appears.

## Files

| File | What it does |
|------|--------------|
| `compare.js` | The maths: unit conversion, price per unit, cheapest, percentages |
| `format.js` | Turns numbers into text, such as "41.00 per L" and "+9.8%" |
| `app.js` | The screen: item list, Banner and Cards views, text size, install tip |
| `styles.css` | Colours, fonts, layout |
| `sw.js` | Offline cache |
| `tests/` | Automatic checks for `compare.js` and `format.js` |

## License

The code is under the [MIT License](LICENSE).

The Atkinson Hyperlegible font in `fonts/` is © Braille Institute of America and keeps its own [SIL Open Font License](fonts/OFL.txt). The MIT License does not cover it.
