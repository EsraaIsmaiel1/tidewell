<div align="center">

<img src="public/icons/logo.svg" alt="" width="72" height="72" />

# Tidewell

**Money, in steady motion.**

Link your bank accounts, see every balance and transaction in one calm place, and send money to other Tidewell users.

![Next.js 16](https://img.shields.io/badge/Next.js-16-0B2530?logo=nextdotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-0D7F6D?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-0D7F6D?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%2B%20Postgres-0D7F6D?logo=supabase&logoColor=white)
![Plaid](https://img.shields.io/badge/Plaid-bank%20linking-0B2530)
![Dwolla](https://img.shields.io/badge/Dwolla-transfers-0B2530)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3-0D7F6D?logo=tailwindcss&logoColor=white)

[Features](#features) · [Screens](#screens) · [Getting started](#getting-started) · [Sandbox testing](#trying-it-out-in-sandbox) · [Security](#security-notes) · [Brand guide](BRAND.md)

<br />

<!-- GitHub shows the dark screenshot to readers using dark mode. -->
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/home-dark.png" />
  <img src="docs/screenshots/home-light.png" alt="Tidewell home page: total balance of $18,581.15 across three banks, a balance doughnut chart, recent transactions for Everyday Checking, and a sidebar with bank cards and top spending categories" width="100%" />
</picture>

</div>

## Features

| | |
| --- | --- |
| 🔐 **Sign up and sign in** | Email and password through Supabase Auth. Sign-up also creates a Dwolla customer so you can send money. |
| 🔑 **Password reset** | Forgot your password? Get an email link and choose a new one. |
| 🏦 **Link banks** | Connect accounts through Plaid. Each one gets a sharable ID that others use to pay you. |
| 📊 **Home** | Total balance, balance by bank, recent transactions per bank and top spending categories. |
| 💳 **My banks** | Your linked accounts as cards, each with a one-click copy of its sharable ID. |
| 🧾 **Transaction history** | Every transaction on an account, 10 per page, with status and category. |
| 🔁 **Reconnect a bank** | When a bank login expires, the other banks keep working and a banner offers to reconnect it through Plaid's update mode, keeping its accounts and history. |
| 🔌 **Unlink a bank** | Remove a linked account from My banks. Tidewell stops it in Dwolla and ends the Plaid login once no account needs it. Past transfers stay in the other person's history. |
| 👤 **Profile and settings** | See your details, update your address (kept in step with Dwolla) and change your password. |
| 💸 **Transfer funds** | Send money with the recipient's email and sharable ID; every detail is checked on the server first. |
| 🌗 **Light and dark mode** | Follows your system setting, with accessible contrast in both. |
| ♿ **Accessible** | Keyboard focus rings, labelled fields, autofill, screen reader text and reduced-motion support. |

## Screens

> Screenshots use demo data.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/my-banks.png" alt="My banks page with three bank cards and copy buttons for their sharable IDs" /></td>
    <td width="50%"><img src="docs/screenshots/transaction-history.png" alt="Transaction history page with the Everyday Checking balance and a table of transactions" /></td>
  </tr>
  <tr>
    <td align="center"><b>My banks</b>: share a card's ID to get paid</td>
    <td align="center"><b>Transaction history</b>: every transaction, one bank at a time</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/transfer.png" alt="Transfer funds form with the sending bank, note, recipient email, sharable ID and amount" /></td>
    <td width="50%"><img src="docs/screenshots/sign-in.png" alt="Sign-in page with the Tidewell illustration of a bank card and monthly chart" /></td>
  </tr>
  <tr>
    <td align="center"><b>Transfer funds</b>: checked on the server before money moves</td>
    <td align="center"><b>Sign in</b>: email and password with Supabase</td>
  </tr>
</table>

<table>
  <tr>
    <td width="32%" align="center"><img src="docs/screenshots/mobile-home.png" alt="Tidewell home page on a phone" width="260" /></td>
    <td width="68%" align="center"><img src="docs/screenshots/home-dark.png" alt="Tidewell home page in dark mode" /></td>
  </tr>
  <tr>
    <td align="center"><b>On your phone</b></td>
    <td align="center"><b>Dark mode</b></td>
  </tr>
</table>

## Stack

| Area | Tools |
| --- | --- |
| App | Next.js 16 (App Router, server actions, Turbopack), React 19, TypeScript |
| UI | Tailwind CSS 3, shadcn/ui (Radix), lucide-react, Chart.js |
| Auth and database | Supabase (Auth and Postgres) |
| Banking | Plaid (bank linking, balances, transactions), Dwolla (transfers) |
| Errors | Sentry |

## Getting started

You need Node.js 20.9 or newer, plus free sandbox accounts with Supabase, Plaid and Dwolla.

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Set up Supabase**
   - Create a project.
   - Run the files in [supabase/migrations](supabase/migrations) in order in its SQL editor, or `supabase db push` with the Supabase CLI.
   - Under Authentication → URL Configuration, set the Site URL to your app's address (`http://localhost:3000` locally). Confirmation emails link back to it.
   - On the same page, add `http://localhost:3000/auth/callback` (and your deployed address + `/auth/callback`) to Redirect URLs. Password reset emails link there.
   - For quicker local testing, you can turn off email confirmation under Authentication → Sign In / Providers → Email.

3. **Set up Plaid**
   - Copy your Client ID and Sandbox secret from the Plaid Dashboard.
   - Enable the **Dwolla** integration under [Developers → Integrations](https://dashboard.plaid.com/developers/integrations). Without it, logging in to a bank works but linking it fails.

4. **Set up Dwolla**: copy your sandbox key and secret from the Dwolla Dashboard.

5. **Add your keys**: copy [.env.example](.env.example) to `.env` and fill it in.

   | Variable | Where it comes from |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase → Project Settings → API Keys |
   | `SUPABASE_SECRET_KEY` | Same page. Server-only: never expose it to the browser. |
   | `PLAID_CLIENT_ID`, `PLAID_SECRET` | Plaid Dashboard → Developers → Keys |
   | `DWOLLA_KEY`, `DWOLLA_SECRET` | Dwolla Dashboard → Applications |

   For Sentry source map uploads, put `SENTRY_AUTH_TOKEN` in `.env.sentry-build-plugin`. Both env files are git-ignored.

6. **Run it**

   ```bash
   npm run dev
   ```

   Open http://localhost:3000.

## Trying it out in sandbox

- **Sign up**: Dwolla's sandbox checks the details, so use a 2-letter state (`NY`), a real-looking postal code (`11101`), a date of birth as `YYYY-MM-DD` for someone 18 or older, and 4 SSN digits (`1234`).
- **Link a bank**: pick any test bank (for example First Platypus Bank) and sign in with `user_good` / `pass_good`. If asked for a phone number, continue without one; if asked for a code, use `1234`. A new sandbox bank can take a little while to show transactions.
- **Send money**: create a second user and link a bank for them. Copy that account's sharable ID from My banks, then use it with their email on Transfer funds.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build (also uploads source maps to Sentry when a token is set) |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Project structure

```
app/
  (auth)/            sign-in and sign-up pages
  (root)/            signed-in pages: home, my-banks, transaction-history, payment-transfer
components/          page sections and forms; components/ui holds shadcn/ui primitives
lib/
  actions/           server actions the pages call (accounts, transfers, sign-in/up, bank linking)
  data.ts            Supabase queries (server-only)
  dwolla.ts          Dwolla client and helpers (server-only)
  plaid.ts           Plaid client
  supabase.ts        Supabase clients for the signed-in user and for the server
supabase/migrations/ database schema
proxy.ts             refreshes the Supabase session on each request
types/index.d.ts     shared types
```

## Security notes

- Any exported function in `lib/actions` can be called from the browser with any arguments. Each one looks up the signed-in user from the session cookie and never trusts a user ID sent by the browser.
- Database and Dwolla helpers live in `server-only` modules, so client code can't import them.
- Every table has row level security on and no policies, so only the server (using the secret key) can read or write data.
- Plaid access tokens never leave the server. SSNs are sent to Dwolla for verification and are not stored.
- `transferFunds` checks the amount, that the sending bank is yours, and that the recipient's email matches the sharable ID before any money moves.

## Known limitations and what's still missing

Last checked December 2026, after unlinking and reconnecting banks were added.

**Setup needed before real users**

- Password reset emails only reach your Supabase team's addresses until you set up custom SMTP (Authentication → Emails → SMTP settings).
- The Sentry integration still points at the old repository name (`banking-app`), so builds warn that they can't find `tidewell`. Reconnect the repository in Sentry.
- `app/api/sentry-example-api` is Sentry's sample route and can be deleted.

**Transactions**

- No search, filters or export (CSV) on Transaction history.
- Every page load pulls the full transaction history from Plaid again. No sync cursor is saved, and Plaid's `modified` and `removed` updates are ignored, so edited or reversed bank transactions can show stale.
- Categories come from Plaid's deprecated `category` field instead of `personal_finance_category`.
- Balances and transactions are fetched from Plaid on every page load, so My banks takes a few seconds per bank.

**Transfers**

- Transfer statuses are refreshed from Dwolla when a page loads, not by webhooks, and there are no notifications (email or in-app) when a transfer settles or fails.
- No saved recipients and no scheduled or recurring transfers.
- No confirmation step before sending, and no daily or per-transfer limit beyond the form's format check.

**Account**

- You can't change your email address or delete your account.
- Name and date of birth can't be edited, because Dwolla doesn't allow it on a verified customer.

**Quality**

- There are no automated tests yet. Password reset, profile, unlinking and reconnecting were checked by hand in sandbox.
- Not checked by hand: finishing a reconnect inside Plaid's window, and a user with one working and one expired bank login.
- After you remove a bank, keyboard focus goes back to the top of the page instead of the next card.
- The Plaid script is loaded twice (by the sidebar and the mobile nav), which logs a console warning.
- `npm audit` reports one high-severity zod issue that only clears with a breaking upgrade to zod 4.
