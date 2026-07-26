# JobForge

Mobile-first estimate → schedule → invoice app for solo plumbers, HVAC techs, and electricians.

**Pitch:** Create a professional estimate in under 3 minutes on-site, convert it to a job, then invoice and get paid via Stripe — without retyping.

## Stack

- **App:** React Native (Expo Router) + TypeScript
- **Local MVP data:** AsyncStorage (works offline / without cloud keys)
- **Production backend:** Supabase (Auth, Postgres, RLS, Storage)
- **Payments:** Stripe Checkout payment links + Pro subscription
- **PDF:** `expo-print` + native share sheet (server stub included)

## Quick start

```bash
npm install
npm run start
```

Then press `w` for web, or scan the QR with Expo Go.

### Demo mode (no keys required)

1. Open the app → **Try demo (Torres Plumbing)**
2. Explore customers, estimates, jobs, invoices
3. Walk the pipeline: Estimate → Convert to job → Create invoice → Stripe link / mark paid

### Fresh account

1. **Create account** → onboarding wizard (business, trades, rates)
2. Add a customer → new estimate → share PDF → convert to job → invoice

## Environment

Copy `.env.example` to `.env` (or Expo env):

```bash
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY=
```

Without these, the app runs fully in **local demo / local account** mode.

## Supabase setup

1. Create a Supabase project
2. Run `supabase/schema.sql` in the SQL editor
3. Optionally adapt `supabase/seed.sql` for a sample plumbing business
4. Create a Storage bucket `jobforge-media`
5. Deploy edge functions under `supabase/functions/` (payment link + PDF stub)
6. Enable Email auth (+ Apple/Google providers when ready)

## Monetization gates

| Plan | Price | Limits |
|------|-------|--------|
| Free | $0 | 5 active jobs/month, watermarked PDFs |
| Pro | $39/mo or $349/yr | Unlimited jobs, branded PDFs, templates |

Paywall: in-app **Upgrade** / `/paywall`. Demo upgrade flips local plan to Pro.

## Core user journey

1. Create customer  
2. Build estimate with labor/material lines + photos  
3. Share branded PDF  
4. Convert accepted estimate → scheduled job  
5. Complete job (checklist, parts, before/after photos)  
6. Create invoice → Stripe payment link or mark paid (cash/check/Zelle)  

## Project structure

```
app/                 Expo Router screens
components/          UI + line-item editor
store/               AppProvider + demo seed
lib/                 money, pdf, supabase, theme
supabase/            schema, seed, edge functions
types/               shared models
QA_CHECKLIST.md      manual QA
```

## Scripts

```bash
npm run start          # Expo dev server
npm run web            # Web
npm run android        # Android
npm run ios            # iOS (macOS)
npm run typecheck      # tsc --noEmit
npm run test:money     # money math smoke test
```

## Notes

- Primary actions are wired end-to-end in local mode.
- Apple/Google OAuth, Expo push reminders, and live Stripe Checkout activate when keys + native builds are configured.
- See `QA_CHECKLIST.md` before shipping a pilot build.
