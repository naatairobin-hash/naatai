-- Demo seed for a sample plumbing business.
-- Requires an auth user. Replace :user_id and :email before running,
-- or use the in-app "Try demo" button which seeds local storage.

-- Example (run after creating auth user manually):
-- select id, email from auth.users;

-- \set user_id '00000000-0000-0000-0000-000000000001'
-- \set email 'mike@plumbpro.demo'

insert into public.profiles (id, email, full_name)
values (:'user_id', :'email', 'Mike Torres')
on conflict (id) do update set full_name = excluded.full_name;

insert into public.businesses (
  id, user_id, name, trade_types, phone, email, service_area,
  tax_rate, default_labor_rate, default_markup_pct, onboarding_completed,
  invoice_next_number, estimate_next_number
) values (
  '11111111-1111-1111-1111-111111111111',
  :'user_id',
  'Torres Plumbing Co.',
  array['plumbing'],
  '(512) 555-0142',
  :'email',
  'Austin metro',
  8.25, 95, 25, true,
  1003, 1004
) on conflict (user_id) do nothing;

insert into public.subscriptions (business_id, plan, status)
values ('11111111-1111-1111-1111-111111111111', 'free', 'active')
on conflict (business_id) do nothing;

insert into public.customers (id, business_id, name, phone, email, address, notes, tags)
values
  ('22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111111', 'Sarah Chen', '(512) 555-0198', 'sarah.chen@email.com', '1422 Willow Creek Dr, Austin, TX 78745', 'Prefers morning appointments.', array['residential','vip']),
  ('22222222-2222-2222-2222-222222222202', '11111111-1111-1111-1111-111111111111', 'Oak Street Cafe', '(512) 555-0221', 'ops@oakstreetcafe.com', '88 Oak St, Austin, TX 78702', 'Ask for Luis.', array['commercial'])
on conflict do nothing;

insert into public.estimate_templates (business_id, name, trade_type, notes, line_items)
values (
  '11111111-1111-1111-1111-111111111111',
  'Water heater install',
  'plumbing',
  'Includes haul-away.',
  '[{"description":"Labor — water heater install","type":"labor","qty":3,"unit_cost":95,"markup_pct":0,"taxable":false,"sort_order":0},{"description":"Water heater unit","type":"material","qty":1,"unit_cost":750,"markup_pct":25,"taxable":true,"sort_order":1}]'::jsonb
);
