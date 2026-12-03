# Tidewell

Money, in steady motion. Tidewell links your bank accounts, shows balances and transactions in one place, and sends money between accounts.

Brand guide: [BRAND.md](BRAND.md).

## Stack

- Next.js 16 (App Router, server actions, Turbopack), React 19, TypeScript
- Tailwind CSS 3 with shadcn/ui (Radix)
- Supabase for auth and Postgres
- Plaid for bank linking, Dwolla for transfers
- Sentry for error tracking

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a Supabase project, then run [supabase/migrations/0001_init.sql](supabase/migrations/0001_init.sql) in its SQL editor (or `supabase db push` with the Supabase CLI).
3. Copy `.env.example` to `.env` and fill in the Supabase, Plaid and Dwolla keys. Keep `SUPABASE_SECRET_KEY` server-side only.
4. For Sentry source map uploads, put `SENTRY_AUTH_TOKEN` in `.env.sentry-build-plugin` (git-ignored).
5. Start the dev server:

   ```bash
   npm run dev
   ```

If email confirmation is on in Supabase (Authentication -> Sign In / Providers), new users have to confirm their email before they can sign in.
