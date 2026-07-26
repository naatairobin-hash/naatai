import assert from 'node:assert/strict';

function roundMoney(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function lineTotal(item) {
  const markup = 1 + (item.markup_pct || 0) / 100;
  return roundMoney(item.qty * item.unit_cost * markup);
}

function calcTotals(lineItems, taxRate, discountAmount = 0, depositApplied = 0) {
  const subtotal = roundMoney(lineItems.reduce((sum, i) => sum + lineTotal(i), 0));
  const taxableBase = roundMoney(
    lineItems.filter((i) => i.taxable).reduce((sum, i) => sum + lineTotal(i), 0)
  );
  const tax = roundMoney(taxableBase * (taxRate / 100));
  const total = roundMoney(Math.max(0, subtotal + tax - discountAmount));
  const balanceDue = roundMoney(Math.max(0, total - depositApplied));
  return { subtotal, tax, total, balanceDue };
}

const items = [
  { qty: 3, unit_cost: 95, markup_pct: 0, taxable: false },
  { qty: 1, unit_cost: 780, markup_pct: 25, taxable: true },
  { qty: 1, unit_cost: 65, markup_pct: 25, taxable: true },
];

const t = calcTotals(items, 8.25, 0, 250);
assert.equal(lineTotal(items[0]), 285);
assert.equal(lineTotal(items[1]), 975);
assert.equal(lineTotal(items[2]), 81.25);
assert.equal(t.subtotal, 1341.25);
assert.equal(t.tax, 87.14);
assert.equal(t.total, 1428.39);
assert.equal(t.balanceDue, 1178.39);

console.log('money tests passed');
