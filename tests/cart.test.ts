import { describe, it, expect } from 'vitest';
import { addItem, removeItem, totalize } from '../lib/cart';

describe('cart · happy path', () => {
  it('adds new items', () => {
    const next = addItem([], { productId: 'p1', quantity: 2, unitPriceCents: 500 });
    expect(next).toHaveLength(1);
    expect(next[0].quantity).toBe(2);
  });

  it('merges duplicates', () => {
    const cart = [{ productId: 'p1', quantity: 1, unitPriceCents: 500 }];
    const next = addItem(cart, { productId: 'p1', quantity: 2, unitPriceCents: 500 });
    expect(next[0].quantity).toBe(3);
  });

  it('removes items', () => {
    const cart = [{ productId: 'p1', quantity: 1, unitPriceCents: 500 }];
    expect(removeItem(cart, 'p1')).toHaveLength(0);
  });

  it('computes a basic GB total', () => {
    const totals = totalize(
      [{ productId: 'p1', quantity: 2, unitPriceCents: 1000 }],
      null,
      'GB',
    );
    expect(totals.subtotalCents).toBe(2000);
    expect(totals.taxCents).toBe(400);
    expect(totals.totalCents).toBe(2400);
  });
});

// NOTE (workshop): the following branches have NO tests yet — Track 1 (test-improver)
// should expand coverage for them:
//   - addItem when merged quantity exceeds 99 (throws)
//   - computeTax for DE, US-CA, US-OR, unknown region
//   - totalize when discount > subtotal (taxable should clamp at 0)

import { applyDiscount } from '../lib/cart';

describe('applyDiscount', () => {
  it('returns 0 for null code', () => {
    expect(applyDiscount(2000, null)).toBe(0);
  });

  it('WELCOME10 gives 10 % off any amount', () => {
    expect(applyDiscount(2000, 'WELCOME10')).toBe(200);
  });

  it('WELCOME10 is case-insensitive', () => {
    expect(applyDiscount(2000, 'welcome10')).toBe(200);
  });

  it('VIP25 gives 25 % off when subtotal >= 10 000 cents', () => {
    expect(applyDiscount(10_000, 'VIP25')).toBe(2500);
  });

  it('VIP25 gives 0 when subtotal < 10 000 cents', () => {
    expect(applyDiscount(9_999, 'VIP25')).toBe(0);
  });

  it('FREESHIP gives 0 discount (shipping handled separately)', () => {
    expect(applyDiscount(5000, 'FREESHIP')).toBe(0);
  });

  it('unknown code gives 0 discount', () => {
    expect(applyDiscount(5000, 'NOTACODE')).toBe(0);
  });
});
