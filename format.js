// Pure display helpers: turn comparison numbers into the text shown on screen.

const BASE_UNIT = { weight: 'g', volume: 'ml', count: 'pcs' };

export function formatPercent(p) {
  if (p === null) return '';
  if (p > 0 && p < 0.05) return '+<0.1%'; // would otherwise round to a misleading "+0.0%"
  return '+' + p.toFixed(1) + '%';
}

// One scale for the whole comparison, picked so the cheapest item's number stays readable.
export function unitPriceDisplay(family, minUnitPrice) {
  if (family === 'weight' || family === 'volume') {
    const [big, small] = family === 'weight' ? ['per kg', 'per 100 g'] : ['per L', 'per 100 ml'];
    return minUnitPrice * 1000 > 999 ? { multiplier: 100, label: small } : { multiplier: 1000, label: big };
  }
  const [one, suffix] = family === 'count' ? ['per piece', ' pcs'] : ['per 1', ''];
  for (const m of [1, 100]) {
    if (minUnitPrice * m >= 0.1) return { multiplier: m, label: m === 1 ? one : `per ${m}${suffix}` };
  }
  return { multiplier: 1000, label: `per 1000${suffix}` };
}

// A free item (unit price 0) can't set a readable scale, so use the cheapest non-free one.
export function displayFor(result) {
  const base = result.ranked.find(r => r.unitPrice > 0)?.unitPrice ?? 0;
  return unitPriceDisplay(result.family, base);
}

export function formatMoney(n) {
  return n.toFixed(2);
}

export function itemLabel(item) {
  const name = item.name.trim();
  if (name) return name;
  return `${item.quantity} ${item.unit}`.trim() + ' · ' + item.price;
}

export function incompatibleMessage(itemUnit, family) {
  return `Can't compare ${itemUnit} with ${BASE_UNIT[family]}`;
}

export function hintMessage(result) {
  return result.excluded.some(x => x.reason === 'incompatible')
    ? 'Need at least 2 items with units that can be compared'
    : 'Enter at least 2 items to compare';
}
