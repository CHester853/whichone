import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatPercent, unitPriceDisplay, formatMoney, itemLabel, incompatibleMessage, hintMessage, displayFor } from '../format.js';

test('formatPercent', () => {
  assert.equal(formatPercent(null), '');
  assert.equal(formatPercent(9.756), '+9.8%');
  assert.equal(formatPercent(60), '+60.0%');
  assert.equal(formatPercent(0.0001), '+<0.1%');
});

test('milk shows per L: 0.041/ml → 41.00 per L', () => {
  const d = unitPriceDisplay('volume', 0.041);
  assert.deepEqual(d, { multiplier: 1000, label: 'per L' });
  assert.equal(formatMoney(0.041 * d.multiplier), '41.00');
});

test('expensive weight switches to per 100 g', () => {
  assert.equal(unitPriceDisplay('weight', 2).label, 'per 100 g'); // 2000 per kg > 999
});

test('blank units pick a readable scale', () => {
  assert.equal(unitPriceDisplay(null, 0.02).label, 'per 100'); // water: 500 for 10
  assert.equal(unitPriceDisplay(null, 5).label, 'per 1');
});

test('itemLabel falls back to size · price', () => {
  assert.equal(itemLabel({ name: '', quantity: '2', unit: 'L', price: '82' }), '2 L · 82');
  assert.equal(itemLabel({ name: '  Meiji ', quantity: '2', unit: 'L', price: '82' }), 'Meiji');
  assert.equal(itemLabel({ name: '', quantity: '500', unit: '', price: '10' }), '500 · 10');
});

test('incompatibleMessage', () => {
  assert.equal(incompatibleMessage('ml', 'weight'), "Can't compare ml with g");
});

test('count never shows 0.00 per piece (review #2)', () => {
  assert.deepEqual(unitPriceDisplay('count', 0.0002), { multiplier: 1000, label: 'per 1000 pcs' });
  assert.deepEqual(unitPriceDisplay('count', 0.002), { multiplier: 100, label: 'per 100 pcs' });
  assert.deepEqual(unitPriceDisplay('count', 5), { multiplier: 1, label: 'per piece' });
});

test('hintMessage explains incompatible units (review #4)', () => {
  assert.equal(hintMessage({ excluded: [] }), 'Enter at least 2 items to compare');
  assert.equal(hintMessage({ excluded: [{ index: 1, reason: 'incompatible' }] }), 'Need at least 2 items with units that can be compared');
});

test('displayFor skips a free item when picking the scale (minor #4)', () => {
  assert.equal(displayFor({ family: null, ranked: [{ unitPrice: 0 }, { unitPrice: 0.02 }] }).label, 'per 100');
  assert.equal(displayFor({ family: 'volume', ranked: [{ unitPrice: 0.041 }] }).label, 'per L');
});
