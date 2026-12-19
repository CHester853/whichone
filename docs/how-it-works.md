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

## The final price rules

- **Final price** = price × (1 − promotion %) × (1 − extra promotion %) × (1 + tax %).
- **Promotions stack on each other.** An extra 10% off applies to the already-discounted price, so 20% + 10% is 28% off, not 30%. This is how US stores normally ring up "extra % off".
- **Order of tax and discounts doesn't matter** when everything is a percentage. Tax first or discounts first gives the same total. Example: 100, 20% off, extra 10% off, 8% tax → 77.76 either way.
- **Empty promotion or tax** counts as 0%.
- **Tax** starts at 8% (Cuyahoga County, Ohio) and the app remembers the rate you type on this phone.
- **Promotions** must be 0–100%. Price and tax must be 0 or more.

## The files

| File | What it does |
|------|--------------|
| `index.html` | The page skeleton |
| `styles.css` | Colours, font, layout, the 4 text sizes, the Pop art theme |
| `app.js` | The screen: item list, Banner and Cards views, A− / A+, the install tip, remembering settings |
| `compare.js` | The maths. Pure functions with no screen code: `parseNumber`, `compare` |
| `format.js` | Turns numbers into text: "41.00 per L", "+9.8%", "2 L · 82" |
| `price.html` | The Final price page skeleton |
| `price.js` | The final price maths. Pure function with no screen code: `finalPrice` |
| `price-page.js` | The Final price screen: inputs, result banner, remembering the tax rate |
| `settings.js` | Settings both pages share: saving to the phone, the A− / A+ text size and the Pop theme |
| `sw.js` | Service worker: saves the app on the phone so it works offline |
| `manifest.webmanifest` | App name, icon and colours for **Add to Home Screen** |
| `icons/` | App icon (`icon.svg` is the source; the PNGs are exported from it) |
| `fonts/` | Atkinson Hyperlegible, bundled so it works offline |
| `tests/` | Automatic tests for `compare.js`, `format.js` and `price.js` |

## What's saved on the phone

Only the text size, the chosen layout, the theme (normal or Pop), the tax rate on the Final price page, and whether the install tip was closed (in `localStorage`, keys starting with `whichone.`). The items you type are never saved or sent anywhere.

## Design

- Font: Atkinson Hyperlegible, designed for easy reading.
- Colours: blue `#0369A1` for buttons, green `#16A34A` for cheapest, red `#DC2626` for more expensive. The Pop theme uses blue `#0057B8` for buttons and cheapest, red `#C40000` for more expensive, on yellow halftone dots.
- Every button is at least 44 × 44 px.
- Colour is never the only signal; there's always a label or a percentage.
