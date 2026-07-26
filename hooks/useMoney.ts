import { useApp } from '@/store/AppProvider';
import { calcTotals, formatMoney, lineTotal } from '@/lib/money';
import type { LineItem } from '@/types/models';

export function useMoney() {
  const { state } = useApp();
  const currency = state.business?.currency || 'USD';
  const taxRate = state.business?.tax_rate || 0;
  return {
    currency,
    taxRate,
    format: (n: number) => formatMoney(n, currency),
    lineTotal,
    totals: (items: LineItem[], discount = 0, deposit = 0) =>
      calcTotals(items, taxRate, discount, deposit),
  };
}
