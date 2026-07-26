# APP 1: Solo Trades Ops

**Copy this entire file into a new chat/project when you want to build this app.**

---

## 1. Complete Plan

### Product name (working)
**JobForge** — Estimate → Schedule → Invoice for solo tradespeople

### One-line pitch
A mobile-first business app for 1–5 person plumbers, HVAC techs, and electricians that replaces paper estimates, text-message scheduling, and spreadsheet invoicing.

### Problem
Solo and small-crew tradespeople lose jobs and cash because:
- Estimates take too long and look unprofessional
- Jobs are tracked in texts / notebooks
- Invoices are late or forgotten
- Photos and notes are scattered across the phone
- Enterprise tools (ServiceTitan, Housecall Pro) cost $200–500/mo and are too heavy

### Target user
- Solo plumber / HVAC / electrician
- Owner of a 1–5 person crew
- Technically skilled, not software-savvy
- Needs phone-first UX (often on-site, gloves dirty)

### Goals
1. Create a professional estimate in under 3 minutes on-site
2. Convert estimate → job → invoice without retyping
3. Get paid via Stripe payment link
4. Keep a photo + note history per job/customer

### Monetization
- Free: 5 active jobs/month, watermarked PDFs
- Pro: **$39/month** or **$349/year**
- Optional: Stripe processing fees only (no extra platform fee in v1)

### Success metrics
- Time to first estimate < 3 min
- Estimate → paid invoice conversion tracked
- Week-4 retention > 40% among paid users
- Target: 250 paying users = ~$10K MRR

### Tech stack
- Mobile: React Native (Expo) or Flutter
- Backend: Supabase (Auth, Postgres, Storage) or Firebase
- Payments: Stripe Checkout / Payment Links
- SMS reminders: Twilio (optional phase 2)
- PDF: server-side PDFKit / Puppeteer
- Hosting: Vercel/Railway for API if needed

### 90-day roadmap
| Phase | Weeks | Outcome |
|---|---|---|
| Validate | 1–2 | 15 interviews, landing page, 20 waitlist emails |
| MVP | 3–6 | Auth, customers, estimates, jobs, invoices, Stripe |
| Pilot | 7–8 | 10 paid pilots, fix UX from real jobs |
| Polish | 9–12 | Offline mode lite, PDF branding, referrals |

### Go-to-market
1. Post demos in Facebook groups for plumbers/HVAC
2. Short TikTok/Reels: “estimate in 60 seconds”
3. Local supply house QR flyers
4. Reddit: r/plumbing, r/HVAC, r/electricians (value posts, not spam)
5. Referral: 1 month free per paid referral

---

## 2. Full Functionality List

### A. Authentication & Account
- [ ] Email/password signup + login
- [ ] Magic link login (optional)
- [ ] Google/Apple sign-in
- [ ] Password reset
- [ ] Business profile setup (name, trade type, phone, logo, service area, tax rate, default markup %)
- [ ] Multi-trade tags: Plumbing / HVAC / Electrical / General Handyman
- [ ] Logout + delete account

### B. Customer CRM (lightweight)
- [ ] Create / edit / delete customer
- [ ] Fields: name, phone, email, address, notes, tags
- [ ] Search customers
- [ ] Customer detail page with job history
- [ ] Quick call / SMS / email actions
- [ ] Import contacts (optional)

### C. Estimates
- [ ] Create estimate from customer or blank
- [ ] Line items: description, qty, unit cost, markup %, tax
- [ ] Material + labor line types
- [ ] Photo attachments on estimate
- [ ] Voice-to-text notes for line items
- [ ] Estimate status: Draft / Sent / Accepted / Declined / Expired
- [ ] Generate branded PDF
- [ ] Share PDF via SMS / email / link
- [ ] Duplicate estimate
- [ ] Convert accepted estimate → Job in 1 tap
- [ ] Estimate templates (e.g., “Water heater install”, “AC tune-up”)
- [ ] Deposit request (% or fixed amount)

### D. Jobs / Scheduling
- [ ] Job calendar (day/week views)
- [ ] Create job manually or from estimate
- [ ] Job fields: customer, address, date/time window, duration, status, assigned tech (self or crew)
- [ ] Status pipeline: Scheduled / En Route / On Site / Completed / Cancelled
- [ ] Job checklist (customizable)
- [ ] On-site notes + voice notes
- [ ] Before/after photo gallery
- [ ] Parts used log
- [ ] Travel / parking notes
- [ ] Reminder notifications (push)
- [ ] Reschedule job
- [ ] Recurring maintenance jobs (phase 2)

### E. Invoicing & Payments
- [ ] Create invoice from completed job or estimate
- [ ] Invoice line items auto-filled from estimate/job
- [ ] Tax calculation
- [ ] Discount / deposit applied
- [ ] Invoice statuses: Draft / Sent / Partially Paid / Paid / Overdue
- [ ] Stripe payment link generation
- [ ] Mark paid manually (cash/check/Zelle)
- [ ] Payment history per customer
- [ ] Overdue reminders (push + optional SMS)
- [ ] PDF invoice export
- [ ] Simple sales report (paid this week/month)

### F. Media & Documents
- [ ] Camera capture + gallery upload
- [ ] Compress images for storage
- [ ] Attach media to customer / estimate / job / invoice
- [ ] Cloud storage with secure URLs
- [ ] Offline queue for photo upload (phase 2)

### G. Settings & Business Tools
- [ ] Default labor rate
- [ ] Default material markup
- [ ] Tax rate settings
- [ ] Invoice numbering sequence
- [ ] Business logo + brand colors on PDFs
- [ ] Terms & conditions text block
- [ ] Payment methods accepted note
- [ ] Currency / locale
- [ ] Notification preferences
- [ ] Export data (CSV)

### H. Notifications
- [ ] Push: job reminders
- [ ] Push: invoice paid
- [ ] Push: estimate accepted
- [ ] In-app activity feed

### I. Admin / Subscription
- [ ] Free vs Pro plan gates
- [ ] In-app paywall
- [ ] Stripe Customer Portal / subscription management
- [ ] Usage counters (active jobs)

### J. Quality / Non-functional
- [ ] Mobile-first responsive UI
- [ ] Offline read of recent jobs (phase 2)
- [ ] Fast cold start
- [ ] Accessibility basics (large tap targets)
- [ ] Error handling + empty states
- [ ] Analytics events (estimate created, invoice paid)

---

## 3. Copy-Paste Build Prompt

```text
You are a senior full-stack mobile engineer and product designer. Build a complete production-ready MVP mobile app called "JobForge".

PRODUCT
JobForge is a mobile-first business operations app for solo and small-crew tradespeople (plumbers, HVAC technicians, electricians, handymen with 1–5 employees). It replaces paper estimates, text-message scheduling, and spreadsheet invoicing.

CORE USER JOURNEY
1) Technician creates a customer
2) On-site, creates a professional estimate with line items + photos in under 3 minutes
3) Sends estimate PDF/link to customer
4) Customer accepts → converts to scheduled job
5) Technician completes job with notes/photos
6) Converts job to invoice and collects payment via Stripe payment link

TECH STACK (use unless I specify otherwise)
- Frontend: React Native with Expo (TypeScript)
- Backend: Supabase (Auth, Postgres, Row Level Security, Storage)
- Payments: Stripe (Checkout Payment Links + subscriptions for Pro plan)
- PDF generation: server function (Supabase Edge Function or small Node API)
- State: React Query / TanStack Query
- Navigation: Expo Router
- UI: clean, high-contrast, large tap targets, works outdoors (avoid tiny text)

MONETIZATION
- Free: max 5 active jobs/month, watermarked PDFs
- Pro: $39/month — unlimited jobs, branded PDFs, templates

BUILD THESE FEATURES COMPLETELY

A. Auth & Business Profile
- Email/password + Apple/Google auth
- Onboarding wizard: business name, trade type(s), phone, logo, default labor rate, default markup %, tax rate
- Settings screen to edit all business profile fields

B. Customers
- CRUD customers (name, phone, email, address, notes, tags)
- Search
- Customer detail with linked estimates/jobs/invoices
- Quick actions: call, SMS, email

C. Estimates
- Create/edit estimates with line items (labor/material), qty, unit cost, markup, tax
- Photo attachments
- Statuses: Draft, Sent, Accepted, Declined, Expired
- Templates (create/save/apply)
- Generate branded PDF
- Share via native share sheet
- One-tap convert Accepted estimate → Job
- Duplicate estimate
- Optional deposit amount

D. Jobs / Schedule
- Calendar day + week views
- Job CRUD with status pipeline: Scheduled, En Route, On Site, Completed, Cancelled
- Notes, checklist, parts used, before/after photos
- Push reminders for upcoming jobs
- Reschedule

E. Invoices & Payments
- Create invoice from job or estimate (auto-fill line items)
- Statuses: Draft, Sent, Partially Paid, Paid, Overdue
- Stripe payment link
- Manual mark-as-paid
- PDF invoice
- Basic sales report: paid this week / this month
- Payment history on customer

F. Media
- Camera + library upload
- Attach to estimate/job/customer
- Store in Supabase Storage with RLS

G. Subscription gating
- Enforce Free vs Pro limits
- Paywall UI
- Stripe subscription checkout + manage subscription

H. UX REQUIREMENTS
- Phone-first, thumb-friendly
- Optimistic empty states and helpful onboarding sample data
- Offline-tolerant form drafts (local persistence for in-progress estimate)
- Loading/error/success states everywhere
- Secure by default with Supabase RLS so users only see their own data

DATA MODEL (minimum tables)
- profiles / businesses
- customers
- estimates + estimate_line_items
- jobs + job_photos + job_checklist_items
- invoices + invoice_line_items + payments
- templates
- media_assets
- subscriptions

DELIVERABLES
1) Full app source code with folder structure
2) SQL schema + RLS policies
3) Seed/demo data for a sample plumbing business
4) README with setup steps (env vars for Supabase + Stripe)
5) Concise QA checklist

IMPLEMENTATION RULES
- TypeScript strict
- No placeholder buttons that do nothing — every primary action must work end-to-end
- Keep UI simple and practical, not flashy
- Prefer working MVP completeness over extra unused features
- Do not add social feed, marketplace, or AI chat unless asked

Start by creating the project structure, database schema, and auth/onboarding flow, then implement the estimate → job → invoice → payment pipeline end-to-end before secondary screens.
```

---

## 4. Validation Prompt (optional, before building)

```text
Act as a startup validator. I want to build JobForge, a mobile estimate/schedule/invoice app for solo plumbers, HVAC, and electricians priced at $39/mo.

Give me:
1) 15 interview questions for tradespeople
2) A one-page landing page copy (headline, subhead, 3 bullets, CTA)
3) A scoring rubric to decide go/no-go after 15 interviews
4) The smallest feature set I should charge for in week 1
```
