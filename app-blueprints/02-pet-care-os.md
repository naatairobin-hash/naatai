# APP 2: Independent Pet Care OS

**Copy this entire file into a new chat/project when you want to build this app.**

---

## 1. Complete Plan

### Product name (working)
**PawDesk** — Booking + pet profiles for independent pet care providers

### One-line pitch
An all-in-one booking, client, and pet-profile app for dog walkers, pet sitters, and mobile groomers who currently run their business on texts, Instagram DMs, and Venmo.

### Problem
Independent pet care providers struggle with:
- Booking chaos across texts/DMs
- Missing vaccination / medication / feeding instructions
- No professional client portal
- Manual payment chasing
- No proof-of-walk / care reports for owners
- Enterprise kennel software is too expensive and complex

### Target user
- Solo dog walker / pet sitter / mobile groomer
- Small teams (1–10 staff)
- 10–80 recurring clients
- Needs mobile for field work + simple web portal for pet owners

### Goals
1. Let owners book/request services online
2. Keep complete pet profiles (health, behavior, routines)
3. Send automated reminders and visit reports
4. Collect payments in-app
5. Replace Calendly + Venmo + Google Sheets

### Monetization
- Starter: **$19/month** — 1 provider, up to 30 active pets
- Pro: **$39/month** — unlimited pets, GPS walk tracking, staff seats (up to 5)
- Optional later: Stripe Connect take-rate 1%

### Success metrics
- Booking completed without back-and-forth text
- % of visits with report sent same day
- Monthly retention > 70% after month 2
- Target: 300 Pro users ≈ $10K+ MRR

### Tech stack
- Provider app: React Native (Expo) or Flutter
- Owner portal: Next.js (responsive web)
- Backend: Supabase or Firebase
- Payments: Stripe Checkout / Stripe Connect
- Maps/GPS: Mapbox or Google Maps
- Notifications: OneSignal / FCM / APNs
- Email: Resend or Postmark

### 90-day roadmap
| Phase | Weeks | Outcome |
|---|---|---|
| Validate | 1–2 | Interview 15 walkers/sitters, waitlist |
| MVP | 3–6 | Pets, clients, booking, calendar, payments, visit notes |
| Pilot | 7–8 | 10 providers live with real clients |
| Growth | 9–12 | GPS walks, owner portal polish, referral program |

### Go-to-market
1. Facebook groups for dog walkers / pet sitters
2. Instagram/TikTok “client report” demo clips
3. Local pet store partnerships
4. Offer migration help from spreadsheet (done-for-you onboarding)
5. Referral: both providers get 1 free month

---

## 2. Full Functionality List

### A. Authentication & Roles
- [ ] Provider signup/login
- [ ] Staff member invite (Pro)
- [ ] Pet owner magic-link portal login
- [ ] Role-based access: Owner (business) / Staff / Client
- [ ] Password reset
- [ ] Business profile (name, services, service area, photo, bio, policies)

### B. Service Catalog
- [ ] Create services: Dog Walk, Drop-in Visit, Overnight Sit, Grooming, Boarding (lite)
- [ ] Duration, price, buffer time, add-ons (extra dog, medication admin, holiday rate)
- [ ] Service availability windows
- [ ] Cancellation policy text

### C. Pet Profiles (core moat)
- [ ] Pet CRUD: name, species, breed, age/birthday, weight, sex, photo
- [ ] Medical: vet name/phone, vaccines + expiry dates, allergies, conditions
- [ ] Behavior: energy level, dog reactivity, separation notes, handling tips
- [ ] Routines: feeding schedule, portion, potty cues, walk length prefs
- [ ] Medications with dosage + time
- [ ] Emergency contacts
- [ ] Multi-pet households
- [ ] Vaccine expiry alerts for provider
- [ ] Attach documents (vaccine PDF)

### D. Client Management
- [ ] Client CRUD: name, phone, email, address/gate codes, notes
- [ ] Link pets to clients
- [ ] Household notes (parking, alarm codes, locked rooms)
- [ ] Client tags (VIP, slow payer, key-holder, etc.)
- [ ] Key / access method tracking
- [ ] Search clients/pets

### E. Booking & Calendar
- [ ] Manual booking by provider
- [ ] Client booking request from portal
- [ ] Approve / decline / propose new time
- [ ] Calendar day/week/month
- [ ] Recurring schedules (e.g., Mon–Fri 12pm walk)
- [ ] Assign staff to booking
- [ ] Conflict detection
- [ ] Waitlist for full slots (phase 2)
- [ ] Holiday blackout dates

### F. Visit Execution
- [ ] Check-in / check-out
- [ ] Visit checklist (feed, meds, potty, play)
- [ ] Visit notes
- [ ] Photo/video updates
- [ ] GPS walk route tracking + distance/time (Pro)
- [ ] Medication administered confirmation
- [ ] Incident flag (injury, escape attempt, etc.)

### G. Client Communication
- [ ] Automated booking confirmation
- [ ] Reminder before visit
- [ ] Post-visit report to owner (photos + notes + GPS summary)
- [ ] In-app messaging (provider ↔ client)
- [ ] Broadcast announcement (weather/holiday)
- [ ] Push + email notifications

### H. Payments & Billing
- [ ] Per-visit charges
- [ ] Packages / prepaid walk bundles
- [ ] Invoices
- [ ] Stripe card-on-file (optional)
- [ ] Payment links
- [ ] Tips
- [ ] Payment status on bookings
- [ ] Simple revenue report by week/month/service

### I. Staff (Pro)
- [ ] Invite staff by email
- [ ] Staff calendar assignments
- [ ] Staff permissions (view-only money vs full)
- [ ] Staff activity log

### J. Owner Portal (web)
- [ ] View pets
- [ ] Request booking
- [ ] View upcoming visits
- [ ] View visit reports/history
- [ ] Pay invoices
- [ ] Update emergency info / gate codes
- [ ] Upload vaccine docs

### K. Settings & Subscription
- [ ] Business hours
- [ ] Notification preferences
- [ ] Branding (logo, color) on reports
- [ ] Plan limits + paywall
- [ ] Data export

### L. Non-functional
- [ ] Mobile-first provider UX
- [ ] Secure private media
- [ ] RLS / permissions so clients only see their pets
- [ ] Fast photo upload with compression
- [ ] Analytics: booking completed, report sent, payment received

---

## 3. Copy-Paste Build Prompt

```text
You are a senior full-stack engineer and product designer. Build a complete MVP for "PawDesk", an independent pet care operations platform.

PRODUCT
PawDesk helps dog walkers, pet sitters, and mobile groomers manage clients, pet profiles, bookings, visit reports, and payments. Pet owners get a simple web portal to request bookings and receive visit updates.

USERS / ROLES
1) Business Owner (provider)
2) Staff (optional)
3) Pet Owner (client)

CORE USER JOURNEYS
Provider:
- Add client + pets with medical/behavior/routine details
- Create services and accept bookings
- Check in to a visit, add notes/photos/(GPS walk), complete visit
- Auto-send visit report and collect payment

Pet Owner:
- Open portal link, request a walk/sit
- Receive confirmation + visit report with photos
- Pay invoice

TECH STACK
- Provider mobile app: React Native (Expo) + TypeScript
- Owner portal: Next.js + TypeScript
- Backend: Supabase (Auth, Postgres, RLS, Storage, Edge Functions)
- Payments: Stripe
- Maps/GPS: Mapbox
- Notifications: Expo push + email (Resend)
- UI: calm, friendly, practical — large buttons, clear pet photos, not childish/cluttered

PRICING GATES
- Starter $19/mo: 1 provider, up to 30 active pets
- Pro $39/mo: unlimited pets, GPS tracking, up to 5 staff

BUILD ALL OF THESE FEATURES

A. Auth & Business Onboarding
- Provider signup/login
- Business profile setup (name, services offered, service area, photo, policies)
- Staff invite (Pro)
- Client magic-link access to portal

B. Services
- CRUD services with duration, price, add-ons, buffers
- Availability windows and blackout dates

C. Pets & Clients
- Client CRUD with address, gate/alarm codes, notes
- Pet profiles with photo, breed, medical, vaccines + expiry, allergies, behavior, feeding routines, medications, emergency contacts
- Multi-pet households
- Document upload for vaccine records
- Vaccine expiry reminders

D. Booking & Calendar
- Provider-created bookings
- Client booking requests with approve/decline
- Recurring bookings
- Day/week calendar
- Staff assignment
- Conflict detection
- Booking statuses: Requested, Confirmed, In Progress, Completed, Cancelled

E. Visit Execution
- Check-in/out
- Checklist + notes
- Photo/video attachments
- Medication given confirmation
- GPS walk tracking on Pro (route, distance, duration)
- Incident flag

F. Communication
- Booking confirmation messages
- Pre-visit reminders
- Automatic post-visit report to owner
- Basic provider↔client messaging
- Push + email notifications

G. Payments
- Generate invoice from completed visits
- Packages/prepaid bundles
- Stripe payment link / checkout
- Tips
- Payment status visible on bookings
- Weekly/monthly revenue summary

H. Owner Portal
- View pets and visit history
- Request booking
- Pay invoices
- Update notes/emergency info
- Upload vaccine docs

I. Subscription
- Enforce plan limits
- Stripe subscription checkout + manage plan

DATA MODEL (minimum)
- businesses, users_roles
- clients, pets, pet_medications, pet_documents
- services, service_addons
- bookings, booking_recurrence
- visits, visit_media, visit_gps_points
- invoices, payments, packages
- messages, notifications
- subscriptions

UX RULES
- Provider app must be usable outdoors with one hand
- Every booking should be completable offline-tolerant for notes (sync later if needed)
- No dead buttons; end-to-end flows must work
- Strong privacy: clients only see their own household

DELIVERABLES
1) Mobile app + owner portal source
2) SQL schema + RLS policies
3) Seed data: sample walker with 3 clients / 5 pets / upcoming week of walks
4) README with env setup (Supabase, Stripe, Mapbox, Resend)
5) QA checklist for booking → visit report → payment

Start with schema + auth/onboarding, then implement pet profiles and the booking → visit → report → payment loop before secondary features.
```

---

## 4. Validation Prompt (optional)

```text
Act as a pet-services business consultant. I am building PawDesk for independent dog walkers and sitters at $19–$39/mo.

Provide:
1) Top 10 workflow pain points during a real walking day
2) A competitor teardown checklist (Rover, Time To Pet, Gingr, Calendly+Venmo)
3) A concierge-MVP script to run the product manually for 5 providers before coding
4) Pricing page copy
```
