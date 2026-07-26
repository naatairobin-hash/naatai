import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import type { Business, Customer, Estimate, Invoice } from '@/types/models';
import { calcTotals, formatMoney, lineTotal } from '@/lib/money';

function escapeHtml(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function watermark(isPro: boolean) {
  if (isPro) return '';
  return `<div style="position:fixed;top:40%;left:10%;font-size:48px;color:rgba(0,0,0,0.08);transform:rotate(-30deg);font-weight:700;">JobForge Free</div>`;
}

export function buildEstimateHtml(opts: {
  business: Business;
  estimate: Estimate;
  customer?: Customer;
  isPro: boolean;
}) {
  const { business, estimate, customer, isPro } = opts;
  const totals = calcTotals(estimate.line_items, business.tax_rate);
  const rows = estimate.line_items
    .map(
      (li) => `
      <tr>
        <td>${escapeHtml(li.description)} <span style="color:#666;font-size:11px">(${li.type})</span></td>
        <td style="text-align:right">${li.qty}</td>
        <td style="text-align:right">${formatMoney(li.unit_cost, business.currency)}</td>
        <td style="text-align:right">${li.markup_pct}%</td>
        <td style="text-align:right">${formatMoney(lineTotal(li), business.currency)}</td>
      </tr>`
    )
    .join('');

  return `<!DOCTYPE html><html><head><meta charset="utf-8"/>
  <style>
    body{font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;color:#142033;padding:32px;}
    h1{margin:0;font-size:28px;color:${business.brand_color || '#0E3A4D'}}
    .muted{color:#5B6B7C}
    table{width:100%;border-collapse:collapse;margin-top:24px}
    th,td{padding:10px 8px;border-bottom:1px solid #E5E7EB;font-size:13px}
    th{text-align:left;background:#F3F4F6}
    .totals{margin-top:16px;width:280px;margin-left:auto}
    .totals div{display:flex;justify-content:space-between;padding:4px 0}
    .brand{font-size:12px;letter-spacing:1px;text-transform:uppercase;color:#8A97A6}
  </style></head><body>
  ${watermark(isPro)}
  <div class="brand">Estimate</div>
  <h1>${escapeHtml(business.name)}</h1>
  <p class="muted">${escapeHtml(business.phone || '')} · ${escapeHtml(business.email || '')}</p>
  <p><strong>${escapeHtml(estimate.number)}</strong> — ${escapeHtml(estimate.title)}<br/>
  Status: ${estimate.status}</p>
  ${
    customer
      ? `<p><strong>Bill to</strong><br/>${escapeHtml(customer.name)}<br/>${escapeHtml(customer.address || '')}<br/>${escapeHtml(customer.phone || '')}</p>`
      : ''
  }
  <table>
    <thead><tr><th>Description</th><th style="text-align:right">Qty</th><th style="text-align:right">Unit</th><th style="text-align:right">Markup</th><th style="text-align:right">Total</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <div class="totals">
    <div><span>Subtotal</span><span>${formatMoney(totals.subtotal, business.currency)}</span></div>
    <div><span>Tax (${business.tax_rate}%)</span><span>${formatMoney(totals.tax, business.currency)}</span></div>
    <div style="font-weight:700;font-size:16px;border-top:2px solid #142033;padding-top:8px;margin-top:4px"><span>Total</span><span>${formatMoney(totals.total, business.currency)}</span></div>
    ${
      estimate.deposit_amount
        ? `<div><span>Deposit</span><span>${formatMoney(estimate.deposit_amount, business.currency)}</span></div>`
        : ''
    }
  </div>
  ${estimate.notes ? `<p style="margin-top:24px"><strong>Notes</strong><br/>${escapeHtml(estimate.notes)}</p>` : ''}
  ${business.terms ? `<p class="muted" style="margin-top:32px;font-size:11px">${escapeHtml(business.terms)}</p>` : ''}
  </body></html>`;
}

export function buildInvoiceHtml(opts: {
  business: Business;
  invoice: Invoice;
  customer?: Customer;
  isPro: boolean;
}) {
  const { business, invoice, customer, isPro } = opts;
  const totals = calcTotals(
    invoice.line_items,
    invoice.tax_rate,
    invoice.discount_amount,
    invoice.deposit_applied
  );
  const rows = invoice.line_items
    .map(
      (li) => `
      <tr>
        <td>${escapeHtml(li.description)}</td>
        <td style="text-align:right">${li.qty}</td>
        <td style="text-align:right">${formatMoney(lineTotal(li), business.currency)}</td>
      </tr>`
    )
    .join('');

  return `<!DOCTYPE html><html><head><meta charset="utf-8"/>
  <style>
    body{font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;color:#142033;padding:32px;}
    h1{margin:0;font-size:28px;color:${business.brand_color || '#0E3A4D'}}
    .muted{color:#5B6B7C}
    table{width:100%;border-collapse:collapse;margin-top:24px}
    th,td{padding:10px 8px;border-bottom:1px solid #E5E7EB;font-size:13px}
    th{text-align:left;background:#F3F4F6}
    .totals{margin-top:16px;width:280px;margin-left:auto}
    .totals div{display:flex;justify-content:space-between;padding:4px 0}
    .paid{color:#0F766E;font-weight:700}
  </style></head><body>
  ${watermark(isPro)}
  <div class="muted" style="text-transform:uppercase;letter-spacing:1px;font-size:12px">Invoice</div>
  <h1>${escapeHtml(business.name)}</h1>
  <p class="muted">${escapeHtml(business.phone || '')}</p>
  <p><strong>${escapeHtml(invoice.number)}</strong> · <span class="${invoice.status === 'paid' ? 'paid' : ''}">${invoice.status.replace('_', ' ')}</span></p>
  ${
    customer
      ? `<p><strong>Bill to</strong><br/>${escapeHtml(customer.name)}<br/>${escapeHtml(customer.address || '')}</p>`
      : ''
  }
  <table>
    <thead><tr><th>Description</th><th style="text-align:right">Qty</th><th style="text-align:right">Amount</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <div class="totals">
    <div><span>Subtotal</span><span>${formatMoney(totals.subtotal, business.currency)}</span></div>
    <div><span>Tax</span><span>${formatMoney(totals.tax, business.currency)}</span></div>
    ${invoice.discount_amount ? `<div><span>Discount</span><span>-${formatMoney(invoice.discount_amount, business.currency)}</span></div>` : ''}
    ${invoice.deposit_applied ? `<div><span>Deposit applied</span><span>-${formatMoney(invoice.deposit_applied, business.currency)}</span></div>` : ''}
    <div style="font-weight:700;font-size:16px;border-top:2px solid #142033;padding-top:8px"><span>Balance due</span><span>${formatMoney(totals.balanceDue, business.currency)}</span></div>
  </div>
  ${business.payment_methods_note ? `<p style="margin-top:24px">${escapeHtml(business.payment_methods_note)}</p>` : ''}
  ${invoice.stripe_payment_url ? `<p><a href="${invoice.stripe_payment_url}">Pay online</a></p>` : ''}
  </body></html>`;
}

export async function sharePdfHtml(html: string, filename: string) {
  const file = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, {
      mimeType: 'application/pdf',
      dialogTitle: filename,
      UTI: 'com.adobe.pdf',
    });
  }
  return file.uri;
}
