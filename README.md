# Hold the Little Hands

Official website for **Hold the Little Hands** by **Amos Kenja**: a Christian parenting book that
walks with Hagar and Ishmael through the wilderness and invites parents to hold God's hand first,
so they can faithfully hold their children's hands.

Styling follows the supplied `kindle-master.zip` template (Kindle by MarkUps): its `style.css` and
`default-theme.css` system (Lato headings, Open Sans body, solid hero band, centered heading areas
with 100x3 accent dot bars, white icon overview cards, pricing style order card, 20px radius pill
form inputs, centered footer with circled social buttons) mapped onto the brand tokens in
`app/globals.css`. The template orange accent role is played by brand amber `#E5A93B`, the hero and
dark bands use brand navy `#0F1D3A`, alt sections use `#f8f8f8`, and the M-Pesa green stays reserved
for payment actions. Template placeholder sections with invented content (counters, video review,
reader testimonials, pricing tiers) were replaced with truthful site content: the wilderness quote
band uses the template fixed image band pattern with our Kenyan savanna photograph.

Tagline: Raising children through the wilderness, one hand in God's.

## Stack

- Next.js 16.4.2 (App Router) with React 19.2 and TypeScript
- Tailwind CSS 4.1.10 with a CSS variable token system only (navy, amber, cream, sky, M-Pesa green)
- next-intl 4 for ten locales with locale prefixed URLs, hreflang and RTL support for Arabic
- Lenis smooth scrolling, js-cookie for consent and locale preferences
- next-auth 5 (scaffold only, the public site needs no sign in)
- Fonts served locally from Fontsource packages: Lato (headings) and Open Sans (body), exactly as in the Kindle template
- Real Pexels photography only, see `image-credits.md`. No AI generated images.

## Run locally

Requirements: Node.js 24 or later.

```bash
nvm use
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000/en (you will be redirected to your preferred locale).

Quality gate used before every release:

```bash
npm ci
npx tsc --noEmit
npm run build
npm audit --audit-level=high
```

## Environment variables

Copy `.env.example` to `.env.local` and fill in real values. The important ones before launch:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical base URL for metadata, sitemap and hreflang |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Amos Kenja WhatsApp number in international format (digits only) |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Public contact email shown on the site |
| `NEXT_PUBLIC_BOOK_PRICE_KES` | Single book price in KES. Until set, the site shows `KES XXX` and STK Push is disabled |
| `NEXT_PUBLIC_BOOK_ISBN` | ISBN once assigned. Until set, the footer shows `ISBN: pending` |
| `NEXT_PUBLIC_MPESA_PAYBILL` / `NEXT_PUBLIC_MPESA_TILL` | Manual payment numbers shown with copy buttons |
| `MPESA_ENV` | `sandbox` or `production` |
| `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, `MPESA_PASSKEY`, `MPESA_SHORTCODE`, `MPESA_CALLBACK_URL` | Daraja credentials, server side only |
| `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` + `RECAPTCHA_SECRET_KEY` | reCAPTCHA v3 keys |
| `NEXT_PUBLIC_RECAPTCHA_V2_SITE_KEY` + `RECAPTCHA_V2_SECRET_KEY` | reCAPTCHA v2 fallback keys used when the v3 score is below 0.5 |
| `NEXTAUTH_SECRET`, `NEXTAUTH_URL` | NextAuth scaffold |

If reCAPTCHA keys are empty the forms still work locally and verification is skipped. Add keys
before launch so protection applies to every form (inquiry, STK Push and manual confirmation).

## M-Pesa checkout

Two paths are always shown side by side:

1. **STK Push (Daraja)**: `POST /api/mpesa/stk-push` validates the Safaricom number (07 or 01
   prefixes, or international equivalents), fetches a Daraja OAuth token server side, sends the
   push, and shows "Check your phone and enter your M-Pesa PIN to complete."
   `POST /api/mpesa/callback` acknowledges Safaricom callbacks.
2. **Manual fallback**: Paybill or Till number with copy to clipboard, amount due, and a field to
   paste the M-Pesa confirmation code (`POST /api/orders/manual`).

Getting Daraja credentials:

1. Create or sign in to a Safaricom developer account and create an app.
2. For testing, use the sandbox, copy the consumer key and secret, and generate a passkey for
   your shortcode.
3. Add the values to `.env.local`, set `MPESA_ENV=sandbox` and point `MPESA_CALLBACK_URL` at a
   public HTTPS URL such as `https://your-domain.example/api/mpesa/callback`.
4. Test with a sandbox phone number, then switch to production credentials at launch.

Before launch, wire persistence where marked with `TODO` comments: store STK Push results from
the callback, manual confirmation codes, and inquiry submissions in your database, order inbox
or email service.

## Languages

Locales: `en`, `sw`, `rw`, `fr`, `es`, `pt`, `ar`, `ha`, `lg`, `so`.
Canonical URLs and hreflang are generated per locale. Arabic renders right to left (`dir="rtl"`).

All UI strings live in `messages/<locale>.json` (English is the master, 212 keys). UI, checkout,
FAQ, meta and voice tour strings are translated in every locale. Long form texts (book
description, author biography, privacy and terms) are fully translated for the core set
(`en`, `sw`, `rw`, `fr`, `es`, `pt`) and fall back to English for the extended set
(`ar`, `ha`, `lg`, `so`), as specified in the brief.

Copy rule for all locales: no em dashes in any user facing string. Use commas, periods, colons
or parentheses instead. Run a quick check before merging translation changes:

```bash
python3 -c "import pathlib; bad=[str(p) for p in pathlib.Path('.').rglob('*') if p.suffix in ('.json','.ts','.tsx','.css') and 'node_modules' not in str(p) and '\u2014' in p.read_text(encoding='utf-8', errors='ignore')]; print(bad or 'clean')"
```

To add a locale: add the code to `i18n/routing.ts` (routing, `LOCALE_NAMES`,
`LOCALE_VOICE_LANG`), copy `messages/en.json` to `messages/<code>.json` and translate it, then
add the code to `NEXT_PUBLIC_SUPPORTED_LOCALES` in `.env.example` documentation.

## Pages and SEO

Home (hero, about the book, quote banner, about the author, M-Pesa order, inquiry, FAQ),
`/about`, `/order`, `/resources`, `/contact`, `/privacy`, `/terms`, each in every locale.

SEO includes per locale and per page metadata, canonical URLs, hreflang with `x-default`,
Open Graph and Twitter cards using static images in `public/og/`, JSON-LD `Book`, `Person`,
`BreadcrumbList` and `FAQPage` schemas, an auto generated sitemap (`app/sitemap.ts`) covering all
pages and locales, and `robots.txt` allowing all crawlers with a sitemap reference.

## Deploy (Vercel)

`vercel.json` pins region `cdg1` and sets security headers (frame options, content type sniffing,
referrer policy, HSTS and a restrictive permissions policy).

1. Push the branch and open a pull request (title and body are in the project brief).
2. Create a Vercel project from the repository, framework preset Next.js.
3. Add the environment variables above in the Vercel project settings.
4. Deploy. After merging to the production branch, production deployments follow automatically.

## Launch checklist (needs Amos Kenja input)

- [ ] Confirm the book price and set `NEXT_PUBLIC_BOOK_PRICE_KES`
- [ ] Supply the real Paybill or Till number (`NEXT_PUBLIC_MPESA_PAYBILL` / `_TILL`)
- [ ] Replace `NEXT_PUBLIC_WHATSAPP_NUMBER=254000000000` with the real WhatsApp number
- [ ] Supply Daraja production credentials and the public callback URL
- [ ] Replace the placeholder author portrait in `public/images/author-portrait.jpg` with a real
      photo of Amos Kenja, and update `image-credits.md`
- [ ] Add the ISBN when assigned (`NEXT_PUBLIC_BOOK_ISBN`)
- [ ] Add reCAPTCHA v3 and v2 keys
- [ ] Connect inquiry submissions and manual order confirmations to an inbox or database
- [ ] Supply a sample chapter excerpt for `/resources` when ready (page currently shows a
      coming soon notice)
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the final domain

## Notes

- WhatsApp floating button: bottom right, 56px, prefilled with
  "Hello Amos, I would like to inquire about Hold the Little Hands".
- Voice tour button: bottom left, same size. Speaks a short guided tour in the visitor's locale
  (rate 0.95, pitch 1.1) using the browser speech synthesis voice for that language where
  available.
- Cookie consent key: `hold-little-hands-cookie-consent`.
- No invented reviews, claims or credentials are used anywhere on the site.
