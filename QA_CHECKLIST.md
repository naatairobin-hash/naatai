# JobForge QA Checklist

## Auth & onboarding
- [ ] Demo login loads Torres Plumbing sample data
- [ ] Signup → onboarding → home works
- [ ] Onboarding requires business name + at least one trade
- [ ] Sign out returns to login; data persists for re-login
- [ ] Wipe data clears storage

## Customers
- [ ] Create / edit / delete customer
- [ ] Search filters by name/phone/address/tags
- [ ] Call / SMS / email buttons open system apps when fields present
- [ ] Customer detail shows linked estimates, jobs, invoices, payments

## Estimates
- [ ] Create estimate with labor + material lines
- [ ] Totals update (qty × unit × markup + tax)
- [ ] Draft auto-saves while editing new estimate
- [ ] Apply template populates line items
- [ ] Add photo from library
- [ ] Status transitions: draft → sent → accepted / declined / expired
- [ ] Share PDF opens share sheet (watermark on Free)
- [ ] Duplicate estimate creates draft copy
- [ ] Convert to job creates scheduled job and marks accepted
- [ ] Create invoice from estimate copies lines + deposit

## Jobs / schedule
- [ ] Day and week calendar views
- [ ] Create job manually
- [ ] Free plan blocks 6th job this month → paywall
- [ ] Status pipeline: Scheduled → En Route → On Site → Completed
- [ ] Checklist toggles persist
- [ ] Parts log works
- [ ] Before/after photos attach
- [ ] Reschedule updates start time

## Invoices & payments
- [ ] Invoice from completed job
- [ ] Share PDF invoice
- [ ] Stripe payment link generates URL and sets status sent
- [ ] Mark paid via cash/check/Zelle records payment + activity
- [ ] Sales report: paid this week / month + outstanding

## Subscription
- [ ] Free watermark shows on PDF HTML
- [ ] Upgrade to Pro removes limit and watermark flag
- [ ] Downgrade to Free restores limit
- [ ] Template create gated for Free

## Settings
- [ ] Business profile edits rates/tax/brand/terms
- [ ] CSV export alert shows data
- [ ] Reload demo replaces local state

## UX / quality
- [ ] Large tap targets (≥44pt) on primary actions
- [ ] Empty states on customers / invoices / activity
- [ ] Loading indicators on save actions
- [ ] Works on phone-width web and Expo Go
- [ ] No placeholder primary buttons that no-op
