import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseNumber, compare } from '../compare.js';

const it = (quantity, unit, price, name = '') => ({ name, quantity, unit, price });

test('parseNumber accepts dot and comma, rejects junk', () => {
  assert.equal(parseNumber('1.5'), 1.5);
  assert.equal(parseNumber(' 1,5 '), 1.5);
  assert.ok(Number.isNaN(parseNumber('')));
  assert.ok(Number.isNaN(parseNumber('abc')));
});

test('spec milk example: 2L 82, 1L 45, 500ml 25', () => {
  const r = compare([it('1', 'L', '45'), it('2', 'L', '82'), it('500', 'ml', '25')]);
  assert.deepEqual(r.ranked.map(x => x.index), [1, 0, 2]);
  assert.equal(r.ranked[0].isCheapest, true);
  assert.equal(r.ranked[0].percentMore, null);
  assert.equal(r.ranked[1].percentMore.toFixed(1), '9.8');
  assert.equal(r.ranked[2].percentMore.toFixed(1), '22.0');
  assert.equal(r.family, 'volume');
});

test('spec water example, blank units: 500 for 10 vs 250 for 8 → +60%', () => {
  const r = compare([it('500', '', '10'), it('250', '', '8')]);
  assert.equal(r.ranked[1].index, 1);
  assert.equal(r.ranked[1].percentMore.toFixed(1), '60.0');
  assert.equal(r.family, null);
});

test('kg vs g converts', () => {
  const r = compare([it('1', 'kg', '100'), it('800', 'g', '90')]);
  assert.equal(r.ranked[0].index, 0);
});

test('ties: both cheapest, no percent', () => {
  const r = compare([it('1', 'L', '40'), it('2', 'L', '80'), it('1', 'L', '50')]);
  assert.deepEqual(r.ranked.filter(x => x.isCheapest).map(x => x.index).sort(), [0, 1]);
  assert.equal(r.ranked.find(x => x.index === 1).percentMore, null);
});

test('incomplete items excluded; fewer than 2 → not enough', () => {
  const r = compare([it('1', 'L', '40'), it('', 'L', '30'), it('0', 'L', '5'), it('1', 'L', '-1')]);
  assert.equal(r.enough, false);
  assert.deepEqual(r.excluded.map(x => [x.index, x.reason]), [[1, 'incomplete'], [2, 'incomplete'], [3, 'incomplete']]);
});

test('odd family excluded, rest compared (owner decision)', () => {
  const r = compare([it('500', 'g', '20'), it('1', 'kg', '35'), it('1', 'L', '10')]);
  assert.equal(r.family, 'weight');
  assert.deepEqual(r.excluded, [{ index: 2, reason: 'incompatible', family: 'volume' }]);
  assert.equal(r.enough, true);
});

test('family tie → first entered wins', () => {
  const r = compare([it('1', 'L', '10'), it('500', 'g', '20')]);
  assert.equal(r.family, 'volume');
  assert.equal(r.enough, false);
});

test('blank unit adopts reference family base unit', () => {
  const r = compare([it('1', 'kg', '100'), it('500', '', '40')]); // 500 → 500 g
  assert.equal(r.ranked[0].index, 1);
});

test('price 0 is cheapest, others have null percent', () => {
  const r = compare([it('1', 'L', '0'), it('1', 'L', '10')]);
  assert.equal(r.ranked[0].index, 0);
  assert.equal(r.ranked[1].percentMore, null);
  assert.equal(r.ranked[1].isCheapest, false);
});

test('changing a unit re-ranks (Review Focus 5)', () => {
  const items = [it('500', 'g', '20'), it('1', 'kg', '35'), it('300', 'g', '5')];
  assert.equal(compare(items).ranked[0].index, 2);
  items[2].unit = 'ml';
  const r = compare(items);
  assert.equal(r.ranked[0].index, 1);
  assert.equal(r.excluded[0].reason, 'incompatible');
});

test('parseNumber: comma + 3 digits is a thousands separator (review #1)', () => {
  assert.equal(parseNumber('1,000'), 1000);
  assert.equal(parseNumber('12,500.5'), 12500.5);
  assert.equal(parseNumber('1,25'), 1.25);
  const r = compare([it('1', 'kg', '5'), it('1,000', 'g', '4.9')]);
  assert.equal(r.ranked[0].index, 1);
});

test('parseNumber ignores currency symbols and spaces (minor #2)', () => {
  assert.equal(parseNumber('$3'), 3);
  assert.equal(parseNumber('฿ 25'), 25);
  assert.equal(parseNumber('1 000'), 1000);
  assert.equal(parseNumber('1 000,5'), 1000.5);
  assert.ok(Number.isNaN(parseNumber('$')));
});
