# APP 3: Music Teacher Studio

**Copy this entire file into a new chat/project when you want to build this app.**

---

## 1. Complete Plan

### Product name (working)
**LessonLedger** — Scheduling, billing, and practice tracking for private music teachers

### One-line pitch
A simple studio OS for private music teachers and tiny music schools to schedule lessons, bill parents automatically, track practice, and stop running their business on GroupMe + Venmo + Google Calendar.

### Problem
Private music teachers lose time and income because:
- Lesson scheduling and makeup lessons are messy
- Parents forget payments
- Practice accountability is weak
- Recital / student organization is scattered
- Generic tools don’t understand lesson packages, absences, or sibling discounts

### Target user
- Private piano / guitar / voice / violin teachers
- Teachers with 10–60 students
- Small studios with 1–5 teachers (phase 2)
- Parents/students as secondary portal users

### Goals
1. Fill a weekly lesson calendar without double-booking
2. Auto-bill lesson packages or monthly tuition
3. Give parents a clean portal for schedules + invoices
4. Make practice streaks visible and motivating
5. Reduce no-shows with reminders

### Monetization
- Teacher Solo: **$24/month**
- Studio: **$49/month** (up to 5 teachers)
- Annual discount: 2 months free

### Success metrics
- % invoices paid on time
- No-show rate reduction
- Weekly active teachers
- Target: 400 solo teachers ≈ $9.6K MRR

### Tech stack
- Web app first (Next.js) — teachers use laptop + phone browser
- Optional PWA / later React Native
- Supabase or Firebase backend
- Stripe Billing for tuition + app subscription
- Calendar sync: Google Calendar
- Email/push: Resend + web push
- File storage for assignments / sheet music links

### 90-day roadmap
| Phase | Weeks | Outcome |
|---|---|---|
| Validate | 1–2 | Interview 15 teachers, collect payment objections |
| MVP | 3–6 | Students, schedule, invoices, parent portal, reminders |
| Pilot | 7–8 | 10 teachers billing real parents |
| Expand | 9–12 | Practice tracking, makeup rules engine, recital mode |

### Go-to-market
1. Facebook groups for piano/music teachers
2. YouTube demos: “How I bill 40 students in 10 minutes”
3. Partner with local music stores / exam boards
4. Teacher influencer affiliate ($20 credit)
5. SEO: “music teacher scheduling software”

---

## 2. Full Functionality List

### A. Auth & Studio Setup
- [ ] Teacher signup/login
- [ ] Studio profile: name, instruments taught, timezone, address/online, logo
- [ ] Lesson default duration (30/45/60)
- [ ] Policies: cancellation window, makeup rules, late fees
- [ ] Stripe onboarding for receiving tuition

### B. Students & Families
- [ ] Student CRUD: name, instrument, level, birthdate, notes
- [ ] Parent/guardian contacts (multiple)
- [ ] Family/household grouping (siblings)
- [ ] Student status: Active / Paused / Trial / Alumni
- [ ] Tags (exam track, beginner adult, etc.)
- [ ] Emergency notes / learning accommodations
- [ ] Search/filter students

### C. Availability & Scheduling
- [ ] Teacher weekly availability blocks
- [ ] One-off availability exceptions
- [ ] Create recurring lessons
- [ ] Calendar views: day/week/month
- [ ] Drag-and-drop reschedule (web)
- [ ] Conflict detection
- [ ] Online lesson link field (Zoom/Meet URL)
- [ ] Location field (home / studio / online)
- [ ] Lesson status: Scheduled / Completed / Cancelled / No-show / Makeup credit
- [ ] Google Calendar sync (phase 2 ok if flagged)

### D. Attendance & Makeup Rules
- [ ] Mark attendance in 1 tap
- [ ] Cancellation by teacher or parent
- [ ] Makeup credit ledger
- [ ] Rules engine examples:
  - 24h notice → makeup credit
  - same-day cancel → forfeited
  - teacher cancel → auto makeup
- [ ] Expiration date for makeup credits
- [ ] Soft block booking when package credits = 0

### E. Billing & Packages
- [ ] Pricing models:
  - Monthly tuition (4 lessons)
  - Lesson packs (e.g., 8-pack)
  - Pay-per-lesson
- [ ] Sibling discounts
- [ ] Registration / materials fees
- [ ] Auto-invoice generation
- [ ] Stripe payment links / card-on-file charges
- [ ] Invoice statuses: Draft / Sent / Paid / Overdue / Void
- [ ] Late fee automation (optional toggle)
- [ ] Payment reminders
- [ ] Revenue dashboard (MTD, outstanding balance)
- [ ] Export CSV for taxes

### F. Parent / Student Portal
- [ ] Magic-link login
- [ ] View upcoming lessons
- [ ] Request reschedule / cancel (according to policy)
- [ ] View invoices + pay
- [ ] View practice assignments
- [ ] Message teacher (simple thread)
- [ ] Update contact info

### G. Practice Tracking
- [ ] Teacher assigns weekly practice goals (minutes or checklist)
- [ ] Student/parent logs practice sessions
- [ ] Streaks and weekly progress bar
- [ ] Practice song/etude checklist
- [ ] Teacher feedback comments
- [ ] Optional practice reminders

### H. Assignments & Resources
- [ ] Attach links/files to student (YouTube, PDF, Drive)
- [ ] Repertoire list per student
- [ ] Exam pieces tracker (date + status)
- [ ] Lesson notes private to teacher + shared summary to parent

### I. Communications
- [ ] Lesson reminders (email/push) 24h and 1h before
- [ ] Payment due reminders
- [ ] Broadcast message to all active parents
- [ ] Missed-lesson follow-up template
- [ ] Birthday notification for teacher

### J. Recital / Events (phase 2 but include data hooks)
- [ ] Create recital event
- [ ] Assign students + piece
- [ ] Order of performance
- [ ] Parent RSVP
- [ ] Printable program PDF

### K. Studio Multi-Teacher (Studio plan)
- [ ] Invite teachers
- [ ] Teacher-specific calendars
- [ ] Shared student records permissions
- [ ] Studio admin revenue rollup

### L. Subscription for LessonLedger itself
- [ ] Solo vs Studio plan gating
- [ ] Stripe subscription management
- [ ] Trial period (14 days)

### M. Non-functional
- [ ] Mobile responsive web
- [ ] Fast calendar interactions
- [ ] RLS: parents only see their children
- [ ] Audit log for invoice voids
- [ ] Accessibility-friendly forms

---

## 3. Copy-Paste Build Prompt

```text
You are a senior full-stack engineer and product designer. Build a complete MVP web app called "LessonLedger" for private music teachers.

PRODUCT
LessonLedger helps private music teachers schedule lessons, manage students/families, bill tuition or lesson packs, enforce makeup-lesson policies, track practice, and give parents a portal for schedules and payments.

PRIMARY USER
Private music teacher (piano/guitar/voice/strings/etc.) managing 10–60 students.

SECONDARY USERS
Parents/students via magic-link portal.

CORE JOURNEYS
1) Teacher onboards, sets availability and pricing
2) Adds student + parent, schedules recurring weekly lesson
3) System auto-generates monthly invoice or deducts pack credit
4) Parent pays via Stripe
5) Teacher marks attendance and assigns practice
6) Parent/student logs practice; teacher sees streaks

TECH STACK
- Next.js (App Router) + TypeScript
- Tailwind CSS + clean accessible UI
- Supabase (Auth, Postgres, RLS, Storage)
- Stripe (tuition payments + SaaS subscription)
- Resend for email
- Optional: Google Calendar API later
- Deployable on Vercel

PRICING
- Solo $24/mo
- Studio $49/mo (up to 5 teachers)
- 14-day trial

BUILD THESE FEATURES END-TO-END

A. Auth & Onboarding
- Teacher signup/login
- Studio setup wizard: instruments, timezone, default lesson length, cancellation/makeup policy, logo
- Stripe Connect or Stripe account linking for receiving tuition (choose simplest secure approach and document it)

B. Students & Families
- Student CRUD with instrument, level, status, notes
- Parent contacts and family grouping for siblings
- Search/filter

C. Availability & Calendar
- Weekly availability editor
- Recurring lessons + one-off lessons
- Week/month calendar
- Reschedule + conflict detection
- Lesson locations: In Studio / At Home / Online (with meeting link)
- Lesson statuses: Scheduled, Completed, Cancelled, No-show, Makeup

D. Attendance & Makeups
- One-tap attendance
- Makeup credit ledger with expiration
- Policy enforcement based on cancellation timing
- Prevent booking when no credits/pack remaining (configurable)

E. Billing
- Support monthly tuition, lesson packs, pay-per-lesson
- Sibling discount support
- Invoice generation + send
- Stripe checkout/payment links
- Overdue reminders
- Revenue dashboard and CSV export
- Outstanding balances list

F. Parent Portal
- Magic link login
- Upcoming lessons
- Cancel/reschedule request under policy
- Invoices + pay
- Practice assignments + logging
- Simple messaging thread with teacher

G. Practice Tracking
- Teacher assigns goals/checklists
- Practice session logging
- Weekly progress + streaks
- Teacher feedback

H. Notes & Resources
- Lesson notes (private + shared)
- Resource links/files per student
- Repertoire list

I. Notifications
- Lesson reminders
- Payment reminders
- Broadcast announcements to active parents

J. SaaS Subscription Gating
- Solo vs Studio features
- Stripe billing for LessonLedger subscription
- Trial clock

DATA MODEL (minimum)
- teachers/studios
- students, guardians, families
- availability_blocks
- lessons
- makeup_credits
- lesson_packages, invoices, payments
- practice_assignments, practice_logs
- messages, notifications
- resources
- subscriptions

UX RULES
- Calm, clear, teacher-friendly UI (not childish)
- Calendar must be the home screen for teachers
- No dead ends; every billing and scheduling action must work
- Parents should complete payment in under 1 minute
- Mobile responsive

DELIVERABLES
1) Full Next.js app code
2) SQL schema + RLS policies
3) Seed data: piano teacher with 8 students, recurring schedule, sample invoices
4) README with env vars and setup
5) QA checklist: schedule → attend → invoice → pay → practice log

Start with schema/auth/onboarding, then calendar + students, then billing, then parent portal and practice tracking.
```

---

## 4. Validation Prompt (optional)

```text
Act as an education-business advisor. I am building LessonLedger for private music teachers at $24–$49/mo.

Give me:
1) A makeup-lesson policy template teachers can customize
2) 10 objections teachers will have to switching from Venmo+Google Calendar
3) A migration checklist from spreadsheet to LessonLedger
4) Email sequence (3 emails) for teacher onboarding
```
