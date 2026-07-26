export function roundMoney(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function lineTotal(item: {
  qty: number;
  unit_cost: number;
  markup_pct: number;
}): number {
  const markup = 1 + (item.markup_pct || 0) / 100;
  return roundMoney(item.qty * item.unit_cost * markup);
}

export function calcTotals(
  lineItems: Array<{
    qty: number;
    unit_cost: number;
    markup_pct: number;
    taxable: boolean;
  }>,
  taxRate: number,
  discountAmount = 0,
  depositApplied = 0
) {
  const subtotal = roundMoney(lineItems.reduce((sum, i) => sum + lineTotal(i), 0));
  const taxableBase = roundMoney(
    lineItems.filter((i) => i.taxable).reduce((sum, i) => sum + lineTotal(i), 0)
  );
  const tax = roundMoney(taxableBase * (taxRate / 100));
  const total = roundMoney(Math.max(0, subtotal + tax - discountAmount));
  const balanceDue = roundMoney(Math.max(0, total - depositApplied));
  return { subtotal, tax, total, balanceDue };
}

export function formatMoney(amount: number, currency = 'USD'): string {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(amount);
  } catch {
    return `$${amount.toFixed(2)}`;
  }
}

export function nextDocNumber(prefix: string, n: number): string {
  return `${prefix}-${String(n).padStart(4, '0')}`;
}
