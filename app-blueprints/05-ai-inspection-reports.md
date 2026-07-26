# APP 5: AI Field Report Writer for Home Inspectors

**Copy this entire file into a new chat/project when you want to build this app.**

---

## 1. Complete Plan

### Product name (working)
**InspectFlow** — Voice + photo notes → branded home inspection PDF in minutes

### One-line pitch
A mobile app for home inspectors that turns on-site voice notes and photos into a polished, branded inspection report—so they leave the property closer to done, not facing 2 hours of typing.

### Problem
Home inspectors lose evenings to report writing:
- They capture dozens of photos and fragmented notes
- Desktop report tools are slow and clunky on-site
- Rewriting the same defect language wastes time
- Clients expect fast turnaround
- Generic AI chat tools don’t know inspection templates or standards

### Target user
- Independent home inspectors
- Small inspection firms (1–5 inspectors)
- Often ASHI / InterNACHI style generalists
- Tech-ok but time-poor; phone is primary field device

### Goals
1. Capture room-by-room evidence hands-free
2. Auto-draft narrative findings from voice + photos
3. Produce branded PDF same day
4. Cut report writing time by 50%+
5. Charge premium SaaS ($49–$99/mo) or per-report

### Monetization
- Starter: **$49/month** — 20 reports
- Pro: **$99/month** — unlimited reports + custom templates + team (3 seats)
- Overage: **$6/report** on Starter
- Annual discount 20%

### Success metrics
- Median minutes from final photo → PDF
- Reports delivered same day %
- Paid retention month 2+
- Target: 150 Pro users ≈ $15K MRR

### Tech stack
- Mobile: React Native (Expo) or Flutter
- Backend: Node/Nest or Supabase Edge + Postgres
- Speech-to-text: OpenAI Whisper / Deepgram
- LLM drafting: OpenAI / Anthropic with strict templates
- Images: S3/Supabase Storage + compression
- PDF: Playwright/Puppeteer or DocRaptor
- Payments: Stripe
- Auth: Supabase/Auth0

### Risk controls (must-have)
- Inspector always reviews/edits before send (human-in-loop)
- Clear disclaimer: AI draft assistant, inspector is responsible for final report
- Store original audio/notes for audit

### 90-day roadmap
| Phase | Weeks | Outcome |
|---|---|---|
| Validate | 1–2 | Shadow 5 inspections / interview 15 inspectors |
| MVP | 3–6 | Job capture, room workflow, AI draft, PDF export |
| Pilot | 7–8 | 10 inspectors use on real paid jobs |
| Harden | 9–12 | Templates library, defect codebook, team seats, speedups |

### Go-to-market
1. InterNACHI / ASHI forums and Facebook groups
2. YouTube: “Full inspection report in 15 minutes”
3. Offer first 5 reports free during onboarding
4. Affiliate with pre-licensing schools
5. SEO: “AI home inspection report software”

---

## 2. Full Functionality List

### A. Auth & Business Setup
- [ ] Inspector signup/login
- [ ] Company profile: name, license #, logo, phone, email, website, address
- [ ] Default report cover page settings
- [ ] Digital signature image/upload
- [ ] Disclaimer/standard of practice text blocks
- [ ] Team invite (Pro)

### B. Inspection Jobs
- [ ] Create job: client name, property address, date/time, buyer/seller/agent contacts
- [ ] Property meta: year built, sqft, beds/baths, occupancy
- [ ] Job statuses: Scheduled / In Progress / Drafting / Ready / Delivered / Archived
- [ ] Appointment reminders
- [ ] Attach contract/order form
- [ ] Search/filter past jobs

### C. On-Site Capture Workflow
- [ ] Room/system navigation checklist (customizable):
  Exterior, Roof, Structure, Electrical, Plumbing, HVAC, Kitchen, Baths, Bedrooms, Basement/Attic, Garage, Safety devices, etc.
- [ ] Per-area voice notes (push-to-talk / continuous)
- [ ] Photo capture with auto-tag to current area
- [ ] Annotate photos (arrow/circle/text)
- [ ] Severity quick tags: Info / Monitor / Priority / Safety
- [ ] Defect picker from codebook + free text
- [ ] Offline capture queue with later sync
- [ ] Battery-friendly camera pipeline / compression

### D. AI Drafting Engine
- [ ] Transcribe voice notes
- [ ] Generate finding summaries per photo/area
- [ ] Suggest severity + recommended action
- [ ] Draft narrative sections in inspector’s tone
- [ ] Use company templates and local clause library
- [ ] “Regenerate” / “Make shorter” / “More technical” controls
- [ ] Confidence flags for low-quality audio/uncertain drafts
- [ ] Never auto-send without approval

### E. Report Editor
- [ ] Sectioned report editor (WYSIWYG lite)
- [ ] Drag reorder findings
- [ ] Edit title, description, location, severity, recommendation
- [ ] Insert/remove photos
- [ ] Summary of critical issues auto-compiled
- [ ] Maintenance tips section toggle
- [ ] Spellcheck
- [ ] Version history / restore previous draft

### F. Templates & Codebook
- [ ] Default general home inspection template
- [ ] Clone/edit templates
- [ ] Defect codebook with reusable language
- [ ] State/region template variants (phase 2 hooks)
- [ ] Snippets for common boilerplates
- [ ] Required-section enforcement checklist

### G. PDF Export & Delivery
- [ ] Branded PDF generation (logo, colors, cover, page numbers)
- [ ] Table of contents
- [ ] Photo pages with captions
- [ ] Summary page of priority/safety items
- [ ] Watermark for draft vs final
- [ ] Email report to client/agent
- [ ] Share link with expiry
- [ ] Download history

### H. Client / Agent Experience (lite)
- [ ] Client delivery email template
- [ ] Secure link view (no login required)
- [ ] Optional client Q&A comment thread (phase 2)

### I. Library & Search
- [ ] Search past findings/photos by keyword
- [ ] Reuse finding language from prior jobs
- [ ] Address history (re-inspect support)

### J. Billing for InspectFlow SaaS
- [ ] Starter/Pro plan enforcement
- [ ] Report usage metering
- [ ] Stripe checkout + customer portal
- [ ] Invoices for subscription

### K. Team Features (Pro)
- [ ] Multiple inspector seats
- [ ] Shared templates/codebook
- [ ] Admin can view all jobs
- [ ] Per-inspector branding override optional

### L. Admin / Quality
- [ ] Prompt/template admin config
- [ ] Audit trail: raw transcript + final edited text
- [ ] Flag AI suggestions that were heavily rewritten (analytics)

### M. Non-functional
- [ ] Strong offline-first capture
- [ ] Encrypted transit + secure private media
- [ ] Fast PDF generation feedback
- [ ] Privacy mode (don’t train public models on customer data; document vendor settings)
- [ ] Error recovery if transcription fails

---

## 3. Copy-Paste Build Prompt

```text
You are a senior mobile/AI engineer and product designer. Build a complete MVP app called "InspectFlow" for home inspectors.

PRODUCT
InspectFlow helps home inspectors capture voice notes and photos on-site, then AI-draft a branded inspection report that the inspector reviews/edits before exporting a PDF and sending to clients.

CRITICAL RULES
- Human-in-the-loop: AI never sends a report automatically.
- Always store original transcripts/notes for audit.
- UI copy must state AI is an assistant; the inspector is responsible for the final report.
- Optimize for one-handed outdoor use.

PRIMARY USER
Independent home inspector doing general residential inspections.

CORE JOURNEY
1) Create job (property + client)
2) Walk property area-by-area, capturing voice notes + photos + severity tags
3) Tap “Generate Draft” → AI builds sectioned findings from transcripts/photos/codebook
4) Inspector edits in report editor
5) Export branded PDF and email/share link to client

TECH STACK
- Mobile: React Native (Expo) + TypeScript
- Backend: Supabase (Auth, Postgres, RLS, Storage) + Edge Functions
- Speech-to-text: OpenAI Whisper API (or Deepgram)
- Drafting LLM: OpenAI API with strict JSON schema output
- PDF: Edge function using a reliable HTML→PDF renderer
- Payments: Stripe
- Offline: local queue for notes/photos (e.g., SQLite) with sync

PRICING GATES
- Starter $49/mo: 20 reports
- Pro $99/mo: unlimited reports, custom templates, 3 seats
- Meter report creation events

BUILD THESE FEATURES COMPLETELY

A. Auth & Company Setup
- Signup/login
- Company profile (name, license, logo, contact, signature, default disclaimers)
- Team invites for Pro

B. Jobs
- CRUD inspection jobs with property/client/agent fields
- Status pipeline: Scheduled, In Progress, Drafting, Ready, Delivered, Archived
- Job list/search

C. On-Site Capture
- Customizable area checklist (Exterior, Roof, Structure, Electrical, Plumbing, HVAC, Interior rooms, Attic/Basement, Garage, Safety devices, etc.)
- Push-to-talk voice notes per area
- Photo capture tagged to area
- Photo annotation (circle/arrow/text)
- Severity tags: Info, Monitor, Priority, Safety
- Defect picker + free text
- Offline capture + sync

D. AI Drafting
- Transcribe audio
- Generate structured findings:
  - area
  - title
  - description
  - severity
  - recommendation
  - linked photo ids
- Use defect codebook + company tone
- Controls: regenerate, shorter, more technical
- Flag low-confidence items
- Require explicit inspector approval before finalization

E. Report Editor
- Sectioned editing
- Reorder findings
- Edit all finding fields
- Add/remove photos/captions
- Auto summary of Priority/Safety items
- Draft vs Final states
- Version history (at least previous save restore)

F. Templates & Codebook
- Default template
- Editable templates
- Reusable defect language snippets
- Required sections checklist

G. PDF & Delivery
- Branded PDF (cover, logo, page numbers, TOC, summary, photo captions)
- Draft watermark vs final
- Email delivery + shareable link
- Delivery logged on job

H. Subscription & Metering
- Stripe plans
- Enforce report limits
- Usage dashboard

DATA MODEL (minimum)
- companies, inspectors, memberships
- jobs, job_contacts, property_details
- areas, captures_audio, captures_photos, annotations
- transcripts
- findings, finding_photos
- templates, defect_codebook_items
- report_versions, delivered_reports
- subscriptions, usage_events

AI IMPLEMENTATION REQUIREMENTS
- Use schema-validated LLM outputs (JSON)
- Prompt must forbid inventing defects not supported by notes/photos
- If evidence is insufficient, mark “Needs inspector input”
- Keep a prompt version string stored with each generation

UX RULES
- Big capture buttons
- Works in bright outdoor conditions (high contrast)
- Assume poor connectivity on-site
- No dead controls
- Make “Generate Draft” and “Export PDF” bulletproof flows

DELIVERABLES
1) Full app + backend/edge function source
2) SQL schema + RLS
3) Seed: sample company, codebook (50 common defects), one demo completed inspection
4) README with env vars, model/provider setup, privacy notes
5) QA checklist: capture offline → sync → draft → edit → PDF → email

Build order:
1) schema/auth/company setup
2) job + on-site capture (including offline queue)
3) transcription + AI draft JSON pipeline
4) report editor
5) PDF/delivery + Stripe gating
```

---

## 4. Validation Prompt (optional)

```text
Act as a home-inspection operations expert. I am building InspectFlow, an AI report writer for inspectors at $49–$99/mo.

Provide:
1) A standard room/system checklist for a general residential inspection
2) 25 common defects with short “finding + recommendation” boilerplate
3) A time-motion script to measure writing time before/after AI
4) Objection-handling script for inspectors worried about AI accuracy/liability
```
