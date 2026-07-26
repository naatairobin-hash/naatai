// Supabase Edge Function: create Stripe Checkout Payment Link for an invoice.
// Deploy: supabase functions deploy create-payment-link
// Secrets: STRIPE_SECRET_KEY

import Stripe from 'https://esm.sh/stripe@14?target=deno';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, {
  apiVersion: '2023-10-16',
});

Deno.serve(async (req) => {
  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return new Response('Unauthorized', { status: 401 });

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { invoice_id } = await req.json();
    const { data: invoice, error } = await supabase
      .from('invoices')
      .select('*, invoice_line_items(*)')
      .eq('id', invoice_id)
      .single();
    if (error || !invoice) {
      return new Response(JSON.stringify({ error: error?.message || 'Not found' }), { status: 404 });
    }

    const lineItems = (invoice.invoice_line_items || []).map((li: any) => {
      const unit = Math.round(li.qty * li.unit_cost * (1 + (li.markup_pct || 0) / 100) * 100);
      return {
        price_data: {
          currency: 'usd',
          product_data: { name: li.description },
          unit_amount: Math.max(unit, 50),
        },
        quantity: 1,
      };
    });

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: lineItems.length
        ? lineItems
        : [
            {
              price_data: {
                currency: 'usd',
                product_data: { name: invoice.number },
                unit_amount: 500,
              },
              quantity: 1,
            },
          ],
      success_url: 'jobforge://invoice-paid?id=' + invoice_id,
      cancel_url: 'jobforge://invoice/' + invoice_id,
      metadata: { invoice_id },
    });

    await supabase
      .from('invoices')
      .update({ stripe_payment_url: session.url, status: 'sent', sent_at: new Date().toISOString() })
      .eq('id', invoice_id);

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500 });
  }
});
