import { test } from 'node:test';
import assert from 'node:assert/strict';
import { finalPrice } from '../price.js';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≈ ${b}`);

test('spec example: 100, 20%, 10%, 8% tax → 77.76', () => {
  near(finalPrice({ price: '100', promo: '20', extra: '10', tax: '8' }).value, 77.76);
});

test('extra promotion optional', () => {
  near(finalPrice({ price: '100', promo: '20', extra: '', tax: '8' }).value, 86.4);
});

test('all promos empty: price plus tax', () => {
  near(finalPrice({ price: '100', promo: '', extra: '', tax: '8' }).value, 108);
});

test('empty price: nothing yet, no error', () => {
  assert.deepEqual(finalPrice({ price: '', promo: '20', extra: '', tax: '8' }), { value: null, error: '' });
});

test('parses comma decimals', () => {
  assert.equal(finalPrice({ price: '10', promo: '12,5', extra: '', tax: '8,25' }).value, 9.47); // 9.471875 to the cent
});

test('accepts currency symbol in price', () => {
  near(finalPrice({ price: '$12.99', promo: '', extra: '', tax: '0' }).value, 12.99);
});

test('100% off is free', () => {
  assert.equal(finalPrice({ price: '50', promo: '100', extra: '', tax: '8' }).value, 0);
});

test('rejects promo over 100 or negative', () => {
  assert.equal(finalPrice({ price: '50', promo: '150', extra: '', tax: '8' }).error, 'Promotions must be between 0 and 100%');
  assert.equal(finalPrice({ price: '50', promo: '', extra: '-5', tax: '8' }).error, 'Promotions must be between 0 and 100%');
});

test('rejects junk or negative price', () => {
  assert.equal(finalPrice({ price: 'abc', promo: '', extra: '', tax: '8' }).error, 'Enter a price of 0 or more');
  assert.equal(finalPrice({ price: '-5', promo: '', extra: '', tax: '8' }).error, 'Enter a price of 0 or more');
});

test('rejects negative tax', () => {
  assert.equal(finalPrice({ price: '50', promo: '', extra: '', tax: '-1' }).error, 'Tax must be 0% or more');
});

test('rounds half cents up like a register: 10 + 8.25% tax → 10.83', () => {
  assert.equal(finalPrice({ price: '10', promo: '', extra: '', tax: '8.25' }).value, 10.83);
  assert.equal(finalPrice({ price: '0.15', promo: '50', extra: '', tax: '0' }).value, 0.08);
});
