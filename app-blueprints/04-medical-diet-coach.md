# APP 4: Condition-Specific Diet Coach (Low-FODMAP First)

**Copy this entire file into a new chat/project when you want to build this app.**

---

## 1. Complete Plan

### Product name (working)
**FodmapDay** — Low-FODMAP meal planning, food scanner, and symptom journal

### One-line pitch
A consumer mobile app that helps people with IBS follow the Low-FODMAP diet with confidence: scan foods, build safe meal plans, track symptoms, and stop guessing every meal.

### Problem
People newly told to try Low-FODMAP face:
- Confusing, conflicting food lists
- Anxiety ordering food / grocery shopping
- Generic calorie apps that ignore FODMAP stacks
- No easy way to correlate meals with symptoms
- Expensive dietitians not always accessible daily

### Target user
- Adults with IBS or suspected FODMAP sensitivity
- Newly diagnosed or in elimination/reintroduction phases
- Busy professionals who need fast “can I eat this?” answers
- Willing to pay for relief and certainty

### Expansion path (same codebase later)
- Renal diet mode
- Epilepsy / therapeutic keto mode
- Eosinophilic esophagitis / allergy-aware mode

### Goals
1. Answer “Can I eat this?” in seconds
2. Generate a 7-day compliant meal plan
3. Track symptoms vs foods to spot triggers
4. Support elimination → reintroduction workflow
5. Monetize via weekly trial → annual subscription

### Monetization (consumer app pattern)
- Free: limited scans (5/day), 1 meal plan, basic journal
- Trial: **$4.99/week**
- Premium: **$9.99/month** or **$39.99–$59.99/year**
- Use RevenueCat for Store subscriptions

### Success metrics
- Day-1 “aha”: successful food check
- D7 retention
- Trial → annual conversion
- Target indie outcome: $5K–15K MRR

### Tech stack
- Flutter or React Native (Expo)
- Backend: Supabase/Firebase
- Food data: Open Food Facts + curated FODMAP database
- AI: vision model for package/menu photo classification (optional layer on top of rules engine)
- Subscriptions: RevenueCat + App Store / Play Billing
- Analytics: PostHog/Amplitude

### Important compliance note
- Not a medical device; include disclaimers
- “Educational / dietary guidance, not medical advice”
- Encourage clinician/dietitian consultation

### 90-day roadmap
| Phase | Weeks | Outcome |
|---|---|---|
| Validate | 1–2 | Survey IBS communities, waitlist, fake-door paywall test |
| MVP | 3–6 | Food checker, lists, meal plan, grocery list, symptom journal |
| Pilot | 7–8 | Closed beta 100 users, improve food DB accuracy |
| Growth | 9–12 | Reintroduction mode, barcode scanner, ASO + TikTok loops |

### Go-to-market
1. App Store Optimization: “low FODMAP scanner”, “IBS food guide”
2. Reddit: r/IBS, r/FODMAPS (be helpful, not spammy)
3. TikTok/Reels: “Is this high FODMAP?” grocery scans
4. Partner with GI dietitian creators
5. Pinterest meal-plan pins

---

## 2. Full Functionality List

### A. Onboarding
- [ ] Sign up (Apple/Google/email)
- [ ] Disclaimer acceptance
- [ ] Phase selection: Elimination / Reintroduction / Personalization / Maintenance
- [ ] Allergies & exclusions (gluten, lactose, nuts, vegetarian/vegan)
- [ ] Disliked foods
- [ ] Cooking time preference
- [ ] Goal setup (reduce bloating, regularity, confidence eating out)

### B. FODMAP Food Database
- [ ] Search foods by name
- [ ] Food detail: FODMAP level by serving size (Low/Moderate/High)
- [ ] Serving-size sensitive status (green/yellow/red)
- [ ] FODMAP category tags (fructans, lactose, polyols, GOS, fructose)
- [ ] Brand-specific packaged foods (as available)
- [ ] Favorites / custom foods
- [ ] Community request “missing food” form
- [ ] Admin-curated corrections pipeline

### C. “Can I Eat This?” Checker
- [ ] Text query checker
- [ ] Barcode scanner
- [ ] Photo scanner (label / menu item) with AI assist + confidence score
- [ ] Explain why (which FODMAP group)
- [ ] Safer alternatives suggestions
- [ ] Stacking warning (multiple moderate foods in one meal)
- [ ] Restaurant mode quick filters

### D. Meal Planning
- [ ] Generate 1-day / 7-day meal plan
- [ ] Breakfast / lunch / dinner / snacks
- [ ] Swap meal item
- [ ] Lock favorites
- [ ] Servings adjuster
- [ ] Nutrition summary (calories/macros lightweight)
- [ ] Phase-aware plan (elimination-safe only when selected)
- [ ] Save / regenerate plans
- [ ] Cooking instructions per recipe
- [ ] Prep-time filters (≤15 / ≤30 / ≤45 min)

### E. Grocery List
- [ ] Auto-build from meal plan
- [ ] Check-off list
- [ ] Aisle/category grouping
- [ ] Pantry already-have toggle
- [ ] Share list

### F. Symptom & Meal Journal
- [ ] Log meal quickly (from plan, search, or photo)
- [ ] Symptom logging: bloating, pain, gas, stool form (Bristol), energy, stress
- [ ] Severity scales
- [ ] Timeline correlation charts (meals vs symptoms)
- [ ] Daily notes / sleep / cycle optional factors
- [ ] Insights: “Foods often logged before high-symptom windows” (correlation, not causation wording)

### G. Reintroduction Wizard
- [ ] Guided tests by FODMAP group
- [ ] Day-by-day protocol checklist
- [ ] Result capture: tolerated / partially / not tolerated
- [ ] Personal safe/unsafe list builder
- [ ] Reminder notifications for test days

### H. Learning Hub (lite)
- [ ] Short lessons: what FODMAPs are, phase explanations
- [ ] Eating-out tips
- [ ] Common mistakes
- [ ] Bookmark articles

### I. Profile & Preferences
- [ ] Dietary preferences
- [ ] Unit system
- [ ] Reminder schedule (meal log / water / symptom check-in)
- [ ] Data export
- [ ] Delete account

### J. Subscription & Paywall
- [ ] Free limits enforcement
- [ ] Weekly trial offer
- [ ] Monthly/yearly packages via RevenueCat
- [ ] Restore purchases
- [ ] Paywall after clear value moment (e.g., after first scan)

### K. Notifications
- [ ] Meal plan ready
- [ ] Reintroduction day reminders
- [ ] Journal reminders
- [ ] Vaccine-style? No — food DB update tips optional

### L. Trust & Safety
- [ ] Medical disclaimer on launch and settings
- [ ] “Not medical advice” on insights
- [ ] Source citations for food ratings where possible
- [ ] Report incorrect food data

### M. Non-functional
- [ ] Fast search (<300ms perceived)
- [ ] Offline access to favorites + recent foods
- [ ] Image compression
- [ ] Accessibility (Dynamic Type, VoiceOver labels)
- [ ] Privacy-friendly analytics

---

## 3. Copy-Paste Build Prompt

```text
You are a senior mobile engineer, nutrition-product designer, and UX writer. Build a complete consumer MVP mobile app called "FodmapDay".

PRODUCT
FodmapDay helps people with IBS follow the Low-FODMAP diet. It combines a serving-size-aware FODMAP food checker, meal planning, grocery lists, symptom journaling, and a reintroduction wizard. This is educational software, NOT a medical device.

IMPORTANT COMPLIANCE
- Show a clear disclaimer during onboarding and in Settings: “Not medical advice. Consult a clinician or dietitian.”
- Insights must use cautious language (correlation, not diagnosis).

PRIMARY USER
Adults starting or following Low-FODMAP (elimination, reintroduction, or maintenance).

CORE JOURNEYS
1) Onboard → choose phase + preferences
2) Scan/search a food → instantly see Low/Moderate/High by serving size + explanation
3) Generate a 7-day elimination-safe meal plan + grocery list
4) Log meals + symptoms → view timeline insights
5) Use reintroduction wizard to test one FODMAP group at a time
6) Hit paywall after value moment; start weekly trial / annual plan

TECH STACK
- React Native (Expo) + TypeScript OR Flutter (pick one and stay consistent)
- Backend: Supabase (Auth, Postgres, Storage)
- Food baseline: Open Food Facts API + a curated fodmap_foods table
- AI photo assist: optional cloud vision/LLM endpoint with confidence score; always allow manual override
- Subscriptions: RevenueCat
- Analytics: PostHog
- UI: calm, clean, high-trust health utility (avoid childish clipart; avoid purple-glow AI clichés)

MONETIZATION
- Free: 5 food checks/day, 1 active meal plan, basic journal
- Trial: $4.99/week
- Premium: $9.99/month or $49.99/year
- Gate: unlimited scans, full plans, reintroduction wizard, insights

BUILD ALL FEATURES BELOW

A. Auth & Onboarding
- Apple/Google/email auth
- Disclaimer acceptance
- Phase selection, allergies/exclusions, dislikes, cook-time preference

B. Food Database & Checker
- Search foods
- Serving-size aware FODMAP status (Low/Moderate/High)
- Category tags (fructans, lactose, GOS, polyols, excess fructose)
- Favorites + custom foods
- Barcode scan
- Photo check assist with confidence + safer alternatives
- Stacking warning for multiple moderate foods
- Report incorrect entry

C. Meal Planner
- 1-day and 7-day generation
- Swap/lock meals
- Phase-aware filtering
- Recipe steps + prep time filters
- Save plans

D. Grocery List
- Auto from plan
- Check-off + category grouping
- Share list

E. Journal & Insights
- Meal logging
- Symptom logging (bloating, pain, gas, Bristol stool, energy, stress)
- Timeline charts
- Gentle insights based on co-occurrence windows

F. Reintroduction Wizard
- Group-by-group protocol
- Daily checklist
- Outcome capture → personal tolerance profile

G. Learning Hub (lite)
- 8–12 short educational cards

H. Subscription
- RevenueCat integration
- Paywall, restore purchases, free limits

I. Notifications
- Journal reminders, reintroduction reminders

DATA MODEL (minimum)
- users, user_preferences
- fodmap_foods, food_serving_rules, user_custom_foods
- meal_plans, recipes, recipe_ingredients
- grocery_lists
- meal_logs, symptom_logs
- reintroduction_plans, reintroduction_results
- subscriptions, feedback_reports

CONTENT BOOTSTRAP
- Include a seed dataset of at least 200 common foods with FODMAP serving guidance (mark sources/assumptions in README)
- Include at least 21 recipes tagged elimination-safe

UX RULES
- First open-to-first food check under 60 seconds
- Big green/yellow/red result states
- No medical fear-mongering copy
- Offline favorites/recent searches
- Every CTA works end-to-end

DELIVERABLES
1) Full mobile app source
2) Schema + RLS
3) Seed foods + recipes
4) README (setup, disclaimers, API keys)
5) QA checklist: scan → plan → grocery → journal → reintroduction → subscription

Start with onboarding + food checker accuracy, then meal plans, then journal/insights, then reintroduction and subscriptions.
```

---

## 4. Validation Prompt (optional)

```text
Act as a consumer health app growth advisor. I am building FodmapDay, a Low-FODMAP scanner + meal planner with a $4.99 weekly trial and ~$49.99 annual plan.

Provide:
1) App Store screenshot script (8 screens)
2) ASO keyword list (30 terms)
3) TikTok content ideas (20 hooks)
4) A fake-door landing page test plan to validate willingness to pay before coding AI photo scan
```
