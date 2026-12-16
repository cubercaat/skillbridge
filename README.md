# SkillBridge

**Your Skills. Your Opportunities. Your Future.**
A global marketplace for jobs, ready-made services, microtasks and professional talent.

Stack: Next.js 14 (App Router) · TypeScript · Tailwind CSS · Framer Motion · Lucide · React Hook Form + Zod · Supabase (Postgres, Auth, Storage, Realtime).

---

## 1. Run it locally

```bash
npm install
cp .env.example .env.local      # fill in the Supabase keys (step 2)
npm run dev                     # http://localhost:3000
```

Without keys the app starts in **demo mode**: every page renders with clearly labelled sample data and all write actions return
"Demo mode: connect Supabase". Nothing is faked as real.

## 2. Connect Supabase

1. Create a project at supabase.com (region close to your users, e.g. Frankfurt).
2. **SQL Editor** → paste and run `supabase/migrations/0001_init.sql`, then `supabase/seed.sql`.
   (Or with the CLI: `supabase link` → `supabase db push` → `psql < supabase/seed.sql`.)
3. **Project Settings → API**: copy `URL`, `anon` key and `service_role` key into `.env.local`.
   The service-role key is used only in server actions (account deletion, adult confirmation) — never in the browser.
4. **Authentication → URL configuration**: Site URL = your domain; add `https://YOUR-DOMAIN/auth/callback` to Redirect URLs.
5. **Authentication → Providers → Email**: keep "Confirm email" ON.
6. Make yourself an admin after registering: `update users set role = 'admin' where email = 'you@example.com';`

## 3. Deploy

Vercel: import the repo, add the four env vars, deploy. Any Node 18+ host works (`npm run build && npm start`).

---

## What is built (Phases 1–2)

| Area | Status |
|---|---|
| Design system (tokens, Card, Button, Field, Badge, Avatar, Modal, Toast, Skeleton, Empty) | ✅ |
| Sidebar, top bar, search, notification dropdown, profile menu, mobile drawer + bottom tabs | ✅ |
| Discover dashboard (reference composition: hero, activity ring, top talent, action cards, categories, Pro card, recommended jobs) | ✅ |
| Public landing page (hero, search, categories, featured talent, jobs, services, how it works, why, FAQ, footer) | ✅ |
| Auth: register (name, username, email, password, country, language, intent), login, logout, email verification, forgot/reset password, protected routes | ✅ |
| Onboarding (photo, intro, skills, languages, rate/availability) with completion progress | ✅ |
| Settings: profile edit, avatar upload (Supabase Storage), skills, privacy toggle, freelancer↔client mode switch, language, 18+ confirmation, account deletion | ✅ |
| Jobs: search (Postgres full-text) + filters + sort + pagination, detail, post job, save, apply (cover letter, price, delivery) | ✅ |
| Client flow: My Jobs, applicants, shortlist / reject / hire → creates project, close job | ✅ |
| Freelancer flow: My Applications with status, withdraw | ✅ |
| Find Talent (filters), public profile, Services list, Microtasks list with atomic capacity-safe accept | ✅ |
| Global search across jobs, talent, services | ✅ |
| Saved items, in-app notifications (mark all read) | ✅ |
| EN / UZ / RU interface (central dictionary in `src/lib/i18n/dict.ts`) | ✅ |
| Database: 35 tables, enums, FKs, indexes, RLS on every table, column-level write grants, rate limits, audit log, double-entry ledger | ✅ schema |

### Security model
- Row Level Security on every table; users only read rows they are party to.
- Counters, ratings, money and moderation flags are not client-writable (column grants).
- State changes that need rules run in `SECURITY DEFINER` functions that check `auth.uid()`:
  `hire_applicant`, `set_application_status`, `accept_microtask` (row lock + capacity + 5-open-task limit + 18+ check),
  `start_conversation`, `admin_set_user_status` (writes `admin_audit_logs`).
- Rate limits: 30 applications / hour, 10 job posts / hour.
- Money: `transactions` + `ledger_entries` (entries per transaction must sum to zero — enforced by a deferred trigger).
  Balances are a view over the ledger, never a stored number. Only server code / signed webhooks may write money rows.

## Next phases

- **Phase 3** — service creation with Basic/Standard/Premium packages, service detail & purchase, microtask posting/submission/review, portfolio CRUD.
- **Phase 4** — messaging UI on Supabase Realtime (tables & RLS ready), project workspace with milestones, orders & deliveries, reviews.
- **Phase 5** — payment provider integration (sandbox first; Payme/Click for Uzbekistan, Stripe internationally) with webhook verification, earnings, payouts, analytics.
- **Phase 6** — admin panel (`/admin`), support tickets, reports & disputes UI.
- **Phase 7** — end-to-end tests of journeys A–D, accessibility and performance passes.

## Known limits
- The SQL migration was reviewed by hand but has not yet been run against a live database here — run it on a fresh Supabase project first and report any error.
- Legal pages are drafts and need review by a lawyer.
- Photos are from Unsplash (free licence); replace with your own before launch if you prefer.
