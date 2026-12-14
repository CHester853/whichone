// Pure comparison logic: no DOM, so it runs in the browser and in Node tests.

export const UNITS = {
  g: { family: 'weight', factor: 1 },
  kg: { family: 'weight', factor: 1000 },
  ml: { family: 'volume', factor: 1 },
  L: { family: 'volume', factor: 1000 },
  pcs: { family: 'count', factor: 1 },
};

// Accepts "1,5" because iPhones in comma locales type the decimal mark as a comma.
export function parseNumber(text) {
  let s = String(text ?? '').replace(/[\s\p{Sc}]/gu, ''); // "$3", "฿ 25", "1 000"
  s = /^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s) ? s.replaceAll(',', '') : s.replace(',', '.'); // "1,000" vs "1,5"
  if (s === '' || !/^[-+]?(\d+\.?\d*|\.\d+)$/.test(s)) return NaN;
  return Number(s);
}

export function compare(items) {
  const excluded = [];
  const complete = [];

  items.forEach((item, index) => {
    const quantity = parseNumber(item.quantity);
    const price = parseNumber(item.price);
    if (!(quantity > 0) || !(price >= 0)) excluded.push({ index, reason: 'incomplete' });
    else complete.push({ index, quantity, price, unit: UNITS[item.unit] ?? null });
  });

  // Reference family: most common among items with a unit; ties go to the earliest item.
  const counts = new Map();
  for (const c of complete) {
    if (c.unit) counts.set(c.unit.family, (counts.get(c.unit.family) ?? 0) + 1);
  }
  let family = null;
  for (const [f, n] of counts) if (family === null || n > counts.get(family)) family = f;

  const comparable = [];
  for (const c of complete) {
    if (c.unit && c.unit.family !== family) {
      excluded.push({ index: c.index, reason: 'incompatible', family: c.unit.family });
    } else {
      comparable.push({ index: c.index, unitPrice: c.price / (c.quantity * (c.unit?.factor ?? 1)) });
    }
  }

  comparable.sort((a, b) => a.unitPrice - b.unitPrice || a.index - b.index);
  const min = comparable.length ? comparable[0].unitPrice : 0;
  const tied = u => u - min <= 1e-9 * Math.max(Math.abs(min), Number.MIN_VALUE);

  const ranked = comparable.map(({ index, unitPrice }) => {
    const isCheapest = tied(unitPrice);
    const percentMore = isCheapest || min === 0 ? null : ((unitPrice - min) / min) * 100;
    return { index, unitPrice, isCheapest, percentMore };
  });

  excluded.sort((a, b) => a.index - b.index);
  return { ranked, excluded, family, enough: ranked.length >= 2 };
}
