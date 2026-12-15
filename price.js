// The final-price maths. Pure functions with no screen code, so they can be tested on their own.
import { parseNumber } from './compare.js';

const isEmpty = x => String(x ?? '').trim() === '';
const pct = x => (isEmpty(x) ? 0 : parseNumber(x)); // empty percentage field counts as 0

// Promotions compound (20% + 10% = 28% off). With only percentages, tax-before or tax-after gives the same total.
export function finalPrice({ price, promo, extra, tax }) {
  if (isEmpty(price)) return { value: null, error: '' };
  const p = parseNumber(price);
  if (!(p >= 0)) return { value: null, error: 'Enter a price of 0 or more' };
  const a = pct(promo), b = pct(extra);
  if (!(a >= 0 && a <= 100 && b >= 0 && b <= 100)) return { value: null, error: 'Promotions must be between 0 and 100%' };
  const t = pct(tax);
  if (!(t >= 0)) return { value: null, error: 'Tax must be 0% or more' };
  const exact = p * (1 - a / 100) * (1 - b / 100) * (1 + t / 100);
  // Round half-up to the cent like a register; toPrecision first so 10.825 isn't read as 10.82499…
  return { value: Math.round(Number(exact.toPrecision(12)) * 100) / 100, error: '' };
}
