# Activating the launch list (and support form)

Status (Phase 1.1): **closed**. No database is connected, so the site shows
"Launch-list sign-up opens soon" instead of a form, and the hero CTA points to
the planned pricing. `/api/interest` returns `503 not_configured`. Nothing pretends to save an email.

## What is needed

1. **A Supabase project for this storefront only.** Do not reuse the older
   ProdXStore database (it already holds `products`, `pxs_*` and other live tables).
2. **One table** (run in that project's SQL editor after review):

```sql
create table if not exists public.pxd_interest_registrations (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  region text check (region in ('in', 'intl')),
  marketing_consent boolean not null default false,
  consent_recorded_at timestamptz,
  source text not null default 'prelaunch',
  created_at timestamptz not null default now()
);
alter table public.pxd_interest_registrations enable row level security;
-- No policies: only the server (service role) can read or write.
```

   For the support form, also create `pxd_support_requests` (see `docs/phase4-drafts/20261205000000_pxd_storefront.sql`).

3. **Environment variables** (Vercel → Project → Settings → Environment Variables, server-side only):

| Variable | Value |
| --- | --- |
| `SUPABASE_URL` | Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (never prefix with `NEXT_PUBLIC_`) |
| `LAUNCH_LIST_ENABLED` | `yes` |

   Redeploy after changing them (launch state is read at build time).

4. **Confirmation email (optional).** `src/lib/email/index.ts` only logs in
   development and preview. To send real confirmations in production, choose a
   provider, add its adapter there after reading its current docs, and set
   `EMAIL_PROVIDER`. Until then sign-ups are stored without an email being sent.

5. **Privacy policy.** Update `/privacy` with the database and email providers
   and retention period before opening sign-up.

## Behaviour once open
- Email is required. Product-update consent is a separate, unticked checkbox.
- Duplicate emails update the existing row (no error shown).
- Rate limit: 5 attempts per IP per 10 minutes (in-memory; move to a shared store before heavy traffic).
