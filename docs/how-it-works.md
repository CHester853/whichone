# How it works

[← Back to README](../README.md)

## The comparison rules

For each item, WhichOne works out **price ÷ quantity** and ranks the items from cheapest to most expensive.

- **Units convert within a family.** g ↔ kg (weight), ml ↔ L (volume), and pcs (count). So 500 ml vs 1 L works.
- **No unit selected** means "same as the others". If every unit is blank, the plain numbers are compared.
- **Different families can't be compared.** g vs ml is an example. The app uses the family most items share and marks the odd item with a message like "Can't compare ml with g". It never guesses a conversion.
- **Percentage** for each other item = (its price per unit − cheapest) ÷ cheapest × 100, shown to 1 decimal, for example "+9.8%". Differences under 0.05% show as "+<0.1%".
- **Ties:** every item with the lowest price per unit is labelled cheapest.
- **Half-filled items** are skipped until they have a quantity above 0 and a price of 0 or more.
- **Number input** accepts `1.5` and `1,5`, `1,000` and `1 000`, and ignores currency symbols like `$` or `฿`.
- **Price per unit** is shown at a readable scale (per kg, per 100 g, per L, per 100 ml, per piece, per 100 …), chosen so the cheapest number isn't something like 0.00.

## The files

| File | What it does |
|------|--------------|
| `index.html` | The page skeleton |
| `styles.css` | Colours, font, layout, the 4 text sizes |
| `app.js` | The screen: item list, Banner and Cards views, A− / A+, the install tip, remembering settings |
| `compare.js` | The maths. Pure functions with no screen code: `parseNumber`, `compare` |
| `format.js` | Turns numbers into text: "41.00 per L", "+9.8%", "2 L · 82" |
| `sw.js` | Service worker: saves the app on the phone so it works offline |
| `manifest.webmanifest` | App name, icon and colours for **Add to Home Screen** |
| `icons/` | App icon (`icon.svg` is the source; the PNGs are exported from it) |
| `fonts/` | Atkinson Hyperlegible, bundled so it works offline |
| `tests/` | Automatic tests for `compare.js` and `format.js` |

## What's saved on the phone

Only the text size, the chosen layout, and whether the install tip was closed (in `localStorage`, keys starting with `whichone.`). The items you type are never saved or sent anywhere.

## Design

- Font: Atkinson Hyperlegible, designed for easy reading.
- Colours: blue `#0369A1` for buttons, green `#16A34A` for cheapest, red `#DC2626` for more expensive.
- Every button is at least 44 × 44 px.
- Colour is never the only signal; there's always a label or a percentage.
