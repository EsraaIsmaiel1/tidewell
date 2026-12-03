# Tidewell brand guide

## Name and idea

**Tidewell**: a tide is steady, predictable movement; a well is a deep, safe store. Together they say what the app does: keeps your money safe and moving.

- **Tagline:** Money, in steady motion.
- **One-liner:** Tidewell keeps your money in steady motion: every account, every transfer, one calm place.

## Personality

| We are | We are not |
| --- | --- |
| Calm and steady | Flashy or hype-driven |
| Clear and plain-spoken | Jargon-heavy |
| Warm and human | Cold or corporate |
| Trustworthy | Stuffy |

## Voice

- Short sentences, everyday words. "Send money", not "initiate a funds transfer".
- Say what happened and what to do next. "We couldn't reach your bank. Try again in a minute."
- No exclamation marks on money screens. Celebrate quietly: "Transfer sent."
- Address the user as "you"; Tidewell is "we".

## Logo

`public/icons/logo.svg`: a coral sun rising over two tide waves, in a rounded teal square.

- Wordmark: "Tidewell" in Fraunces Bold, Harbor (`#0B2530`), set to the right of the mark.
- Keep clear space of at least half the mark's width around it.
- Minimum size: 24 px for the mark.
- Don't recolor, stretch, rotate or add effects to the mark.

## Color

| Role | Name | Hex | Tailwind |
| --- | --- | --- | --- |
| Primary | Tide 600 | `#0D7F6D` | `tide-600` |
| Primary dark | Tide 700 | `#0B6B5D` | `tide-700` |
| Primary bright | Tide 500 | `#17A38A` | `tide-500` |
| Tints | Tide 25 / 50 / 100 / 200 | `#F1FAF8` `#E0F4EF` `#BFE8DF` `#7FD8C4` | `tide-25` … `tide-200` |
| Deep | Tide 900 | `#0A3F38` | `tide-900` |
| Accent | Coral 500 | `#FF7759` | `coral-500` |
| Accent dark | Coral 600 | `#E85C3E` | `coral-600` |
| Ink | Harbor | `#0B2530` | `black-1` |
| Ink soft | Slate | `#3A4A54` | `black-2` |
| Surface | Sand | `#FAF6EF` | `sand` |

Gradients:

- `bg-brand-gradient`: `linear-gradient(120deg, #0A5F53 0%, #0D7F6D 100%)`, for cards and primary buttons (both stops keep white text at WCAG AA)
- `bg-harbor-gradient`: `linear-gradient(120deg, #0B2530 0%, #1E4E5C 100%)`, for secondary cards

Usage:

- Tide is the brand: primary buttons, links, active nav, cards.
- Coral is a spice, not a base: one highlight per screen at most (the sun in the logo, a key chart bar, a badge). Never use it for errors.
- Errors use `#B42318` (`text-destructive`) and money in uses `#027A48`, so money states are never confused with brand color. Never show a state with color alone: debits get a minus sign, credits a plus, errors a written message.
- White text on Tide 600 or darker passes WCAG AA. Don't put white text on Tide 500 or lighter.

## Accessibility tokens

| Token | Value | Why |
| --- | --- | --- |
| Focus ring (`ring`, `:focus-visible`) | 2 px solid `#0B6B5D`, 2 px offset | 6.4:1 on white; every focusable element shows it |
| Input border (`input`, `gray-400`) | `#7D8799` | 3.6:1 on white, meets the 3:1 minimum for control edges |
| Error text (`destructive`) | `#B42318` | 6.4:1 on white |
| Selection | Tide 100 background, Tide 900 text | Branded and readable |

Semantic Tailwind tokens (`primary`, `secondary`, `accent`, `muted`, `destructive`, `input`, `ring`) map onto the palette so the shadcn/ui primitives in `components/ui` stay on brand.

## Dark mode

Tidewell follows the system light/dark setting (`prefers-color-scheme`); there is no in-app toggle.

- Colors that change between modes are CSS variables (`--color-*`, stored as `R G B`) defined in `app/globals.css`, and Tailwind's palette reads them. Using `text-gray-900`, `bg-surface`, `bg-tide-25` and so on gets the right color in both modes without `dark:` classes.
- Use `bg-surface` for cards, sidebars and sheets, not `bg-white`. Keep `text-white` only on teal fills and gradients.
- Brand fills stay the same in both modes: Tide 500/600, the gradients, Coral. Tints (Tide 25–100) turn into deep teals, and text shades (Tide 700/900) turn light.
- Dark surfaces: page `#0E1A1F`, surface `#13232A`, borders `#24363E`, body text `#EEF3F4`, links and focus ring `#5ED3BB` (9.7:1).
- Gray line icons from `public/icons` get the `icon-adaptive` class so they are lightened in dark mode.

## Typography

| Use | Font | Weights |
| --- | --- | --- |
| Display: wordmark, big numbers, page titles | Fraunces (`font-display`) | 600, 700, 900 |
| Body and UI | Inter (`font-inter`) | 400, 500, 600 |

Both load through `next/font/google` in `app/layout.tsx`, which also generates size-matched fallback fonts so text doesn't jump when the web fonts arrive.

- Sizes are in `rem` (the `text-12` … `text-36` utilities), so text follows the user's browser font size.
- Body line height is 1.5. Headings use `text-wrap: balance`.
- Sentence case everywhere: "Transfer funds", not "Transfer Funds".

## Imagery

- Flat shapes, soft waves, rounded corners (cards use a 20 to 22 px radius).
- Sand backgrounds with tide-colored waves at the bottom; one coral sun as the focal point.
- Show the product (cards, balances, simple bar charts), not stock photos of people.

## Assets

| File | Use |
| --- | --- |
| `public/icons/logo.svg` | App mark, favicon |
| `public/icons/auth-image.svg` | Illustration on the sign-in and sign-up pages |
| `public/icons/gradient-mesh.svg` | Profile banner in the right sidebar |
