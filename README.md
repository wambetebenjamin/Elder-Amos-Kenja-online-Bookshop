# Amos Kenja Books

Official author website for **Amos Kenja**. The site opens with the author, then presents his
books for readers, families, schools and churches. **Hold the Little Hands** is the first book
presented. New books by Amos are added to the bookshelf as they are ready, without rebuilding
the site structure.

Styling uses the supplied `kindle-master.zip` template exactly as supplied (Kindle by MarkUps).
The template values in `style.css` and `assets/css/theme-color/default-theme.css` are mirrored in
`app/globals.css`: Lato headings, Open Sans body, orange accent `#ff871c`, orange hero band with
white heading and white pill button, black menu bar at eighty percent opacity, white and
`#f8f8f8` sections, centered heading areas with a 100 by 3 orange dot bar, white overview and
pricing cards, orange bordered icon boxes, 20px radius form inputs, orange send button, square
orange author social buttons and circled footer social buttons. The earlier navy, gold and cream
colours have been removed.

Tagline for Hold the Little Hands: Raising children through the wilderness, one hand in God's.

## Stack

- Next.js 16.4.2 (App Router) with React 19.2 and TypeScript
- Tailwind CSS 4.1.10 with a CSS variable token system built from the template values above
- next-intl 4 for ten locales with locale prefixed URLs, hreflang and RTL support for Arabic
- Lenis smooth scrolling, js-cookie for consent and locale preferences
- Fonts served locally from Fontsource packages: Lato (headings) and Open Sans (body)
- Real Pexels landscape photography and supplied Hold the Little Hands launch photographs, see `image-credits.md`. No AI generated images.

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

## Pages

- `/` Author first homepage: orange template hero about Amos Kenja with slowly crossfading launch
  photographs of the author and the real book cover, role cards, the bookshelf,
  featured book quote band, full author section, featured book order form, contact and FAQ.
- `/books` All books by Amos Kenja from the catalogue described below.
- `/books/<slug>` One page per book with cover, description, price, ISBN, formats, order form
  and ebook download section. Example: `/books/hold-the-little-hands`.
- `/about` The fuller story of Amos Kenja.
- `/order` Order form for the featured book. Kept for existing links and search results.
- `/resources`, `/contact`, `/privacy`, `/terms` in every locale.

## Books catalogue with Google Sheets

The bookshelf is driven by Google Sheets, so Amos can add a new book by adding one row to a
sheet. Supabase is not used. Until the sheet is connected, the site shows the built in seed book
(Hold the Little Hands) from `lib/books.ts`, so the site always works.

### Sheet columns

Create a Google Sheet with a tab named `Books` as the first tab. Use these headers in row 1:

| Column | Meaning |
| --- | --- |
| `slug` | Short web name, for example `hold-the-little-hands`. Lowercase letters, numbers and hyphens only. |
| `title` | Book title. Required. |
| `subtitle` | One short line shown on the book card. |
| `description` | One or two paragraphs. Keep line breaks simple. |
| `price` | Price in Kenya shillings as a number, for example `1200`. Leave empty to show KES XXX. |
| `isbn` | ISBN once assigned. Shows `pending` until then. |
| `cover` | Cover image web address. A Google Drive file sharing link works and is converted by the site. Leave empty to show a styled text cover. |
| `status` | `available`, `coming-soon`, `draft` or `hidden`. Draft and hidden rows are not shown. |
| `featured` | `yes` for the one book highlighted in the hero and order sections. |
| `ebook` | `yes` when an ebook file is sold for this book. |
| `formats` | Optional text such as `Paperback and ebook`. |
| `author` | Optional. Defaults to Amos Kenja. |

A ready made starting file is in `docs/books-sheet-template.csv`. Import it into Google Sheets
with File, Import, then add one row per new book.

### Connect the sheet to the site

1. In the sheet, choose Share and set General access to Anyone with the link, Viewer.
2. Copy the spreadsheet ID from the sheet web address. It is the long part between
   `/d/` and `/edit` in the address.
3. Build the published CSV address with this format, replacing the ID and keeping `gid=0`
   for the first tab:

```text
https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/gviz/tq?tqx=out:csv&gid=0
```

4. Set the server variable in Vercel (Settings, Environment Variables) or in `.env.local`:

```bash
BOOKS_SHEET_CSV_URL=https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/gviz/tq?tqx=out:csv&gid=0
```

5. Redeploy. The site reads the sheet again at most once an hour. If the sheet cannot be
   reached, the built in seed book is shown instead, so the bookshelf never breaks.

## Orders log in Google Sheets (optional)

Orders can also be written into the same spreadsheet on an `Orders` tab. This step is optional
and uses a small Google Apps Script web app. Without it, orders still work, but manual Paybill
or Till codes are confirmed personally by Amos on WhatsApp or email.

1. Add a tab named `Orders` with headers: `createdAt, type, slug, title, quantity, delivery,
   format, phone, code, checkoutRequestId, receipt, amount, status`.
2. In the spreadsheet menu, choose Extensions, Apps Script. Paste this script and replace
   `YOUR_SECRET` with a long random word you keep only in Vercel:

```javascript
function doPost(e) {
  var data = JSON.parse(e.postData.contents);
  if (!data.secret || data.secret !== "YOUR_SECRET") {
    return ContentService.createTextOutput("not allowed");
  }
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Orders");
  sheet.appendRow([
    data.createdAt, data.type, data.slug, data.title, data.quantity,
    data.delivery, data.format, data.phone, data.code,
    data.checkoutRequestId, data.receipt, data.amount, data.status
  ]);
  return ContentService.createTextOutput("ok");
}
```

3. Choose Deploy, New deployment, type Web app. Set Execute as to Me and access to Anyone.
   Deploy and copy the web app address.
4. In Vercel, set `SHEET_ORDERS_WEBHOOK_URL` to that address and `SHEET_ORDERS_SECRET` to the
   same secret used in the script.

Manual ebook confirmation flow: a Paybill or Till order writes a row with status `received`.
Amos checks the M-Pesa SMS, then changes the status cell to `confirmed`. The ebook token check
then finds the code in the Orders tab. Two ways to let the server read that tab privately:

- Preferred: create a Google Cloud API key restricted to the Google Sheets API and to this
  spreadsheet, then set `GOOGLE_SHEETS_API_KEY` and `ORDERS_SPREADSHEET_ID` in Vercel.
- Simpler: share the sheet as Anyone with the link and set `ORDERS_SHEET_CSV_URL` to the
  published CSV address for the Orders tab. Only use this option if you accept that anyone
  with that secret link could read the Orders tab, including phone numbers and codes.

## Ebook download after payment

Yes, the ebook can be downloaded only after payment is confirmed. There is no public direct
link to the ebook file anywhere on the site.

How it works:

1. The buyer chooses the ebook format and pays with M-Pesa STK Push or with Paybill or Till.
2. STK Push buyers keep the checkout request ID returned on screen. The site asks Daraja
   whether that payment completed. Paybill or Till buyers paste their confirmation code from
   the M-Pesa SMS. The site then looks for that code with status `confirmed` in the Orders tab,
   as described above.
3. Only after a confirmed payment does the server issue a private download link. The link
   carries a signed token (`lib/ebook.ts`) and stops working after sixty minutes.
4. The download route (`/api/books/<slug>/ebook-file`) verifies the token, then streams the
   file from a server side source that visitors never see. The file address itself is never
   sent to the browser.

To switch on instant ebook delivery for a book:

1. Put the ebook file in a private place, for example a Google Drive file kept unlisted, and
   copy its direct download address. Keep that address secret.
2. In Vercel, set `EBOOK_DOWNLOAD_SECRET` to a long random secret.
3. Set one of these per book, using the slug in upper case with hyphens changed to underscores.
   For Hold the Little Hands the variable is:

```bash
EBOOK_URL_HOLD_THE_LITTLE_HANDS=https://your-private-file-address
```

   The generic `EBOOK_URL` also works for Hold the Little Hands only. A server file path can
   be used instead with `EBOOK_FILE_HOLD_THE_LITTLE_HANDS` or `EBOOK_FILE_PATH`.
4. Make sure the book row in the sheet has `ebook` set to `yes`, Daraja credentials are set
   for STK Push, and the Orders tab confirmation step above is set for Paybill or Till.
5. Redeploy and test one sandbox payment, then one real small payment.

Until these settings are made, the ebook section honestly says payment confirmation is being
connected and invites the buyer to message Amos on WhatsApp, after which Amos sends the file
personally. No fake download button is shown.

## Environment variables

Copy `.env.example` to `.env.local` and fill in real values. The important ones before launch:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical base URL for metadata, sitemap and hreflang |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Amos Kenja WhatsApp number in international format (digits only) |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Public contact email shown on the site |
| `NEXT_PUBLIC_BOOK_PRICE_KES` | Fallback price for the seed book in KES. Sheet prices take over once the sheet is connected. |
| `NEXT_PUBLIC_BOOK_ISBN` | Fallback ISBN for the seed book once assigned. |
| `NEXT_PUBLIC_MPESA_PAYBILL` / `NEXT_PUBLIC_MPESA_TILL` | Manual payment numbers shown with copy buttons |
| `BOOKS_SHEET_CSV_URL` | Published CSV address of the Books tab. Server side. |
| `SHEET_ORDERS_WEBHOOK_URL` / `SHEET_ORDERS_SECRET` | Optional Apps Script address and secret for writing orders into the Orders tab. |
| `GOOGLE_SHEETS_API_KEY` / `ORDERS_SPREADSHEET_ID` | Preferred private way to read confirmed orders. Server side. |
| `ORDERS_SHEET_CSV_URL` | Simpler shared link way to read confirmed orders. Server side. |
| `EBOOK_DOWNLOAD_SECRET` | Signs private ebook download links. Server side. |
| `EBOOK_URL_HOLD_THE_LITTLE_HANDS` (or `EBOOK_URL`) | Private ebook file address for the book. Server side, never shown to visitors. |
| `MPESA_ENV` | `sandbox` or `production` |
| `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, `MPESA_PASSKEY`, `MPESA_SHORTCODE`, `MPESA_CALLBACK_URL` | Daraja credentials, server side only |
| `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` + `RECAPTCHA_SECRET_KEY` | reCAPTCHA v3 keys |
| `NEXT_PUBLIC_RECAPTCHA_V2_SITE_KEY` + `RECAPTCHA_V2_SECRET_KEY` | reCAPTCHA v2 fallback keys used when the v3 score is below 0.5 |
| `NEXTAUTH_SECRET`, `NEXTAUTH_URL` | NextAuth scaffold |

If reCAPTCHA keys are empty the forms still work locally and verification is skipped. Add keys
before launch so protection applies to every form (inquiry, STK Push and manual confirmation).

## M-Pesa checkout

Two paths are always shown side by side, for the paperback and for the ebook format:

1. **STK Push (Daraja)**: `POST /api/mpesa/stk-push` validates the Safaricom number (07 or 01
   prefixes, or international equivalents), looks up the book price on the server from the
   catalogue, sends the push, and shows "Check your phone and enter your M-Pesa PIN to complete."
   `POST /api/mpesa/callback` acknowledges Safaricom callbacks and writes paid or failed
   results to the Orders tab when connected.
2. **Manual fallback**: Paybill or Till number with copy to clipboard, amount due, and a field to
   paste the M-Pesa confirmation code (`POST /api/orders/manual`).

Getting Daraja credentials:

1. Create or sign in to a Safaricom developer account and create an app.
2. For testing, use the sandbox, copy the consumer key and secret, and generate a passkey for
   your shortcode.
3. Add the values to `.env.local`, set `MPESA_ENV=sandbox` and point `MPESA_CALLBACK_URL` at a
   public HTTPS URL such as `https://your-domain.example/api/mpesa/callback`.
4. Test with a sandbox phone number, then switch to production credentials at launch.

## Languages

Locales: `en`, `sw`, `rw`, `fr`, `es`, `pt`, `ar`, `ha`, `lg`, `so`.

Canonical URLs and hreflang are generated per locale. Arabic renders right to left (`dir="rtl"`).

All UI strings live in `messages/<locale>.json` (English is the master, 268 keys). UI, checkout,
FAQ, meta and voice tour strings are translated in every locale. Long form texts (book
description, author biography, privacy and terms) are fully translated for the core set
(`en`, `sw`, `rw`, `fr`, `es`, `pt`) and fall back to English for the extended set
(`ar`, `ha`, `lg`, `so`), as specified in the brief.

Copy rule for all locales: no em dashes and no en dashes in any user facing string. Use commas,
periods, colons or parentheses instead. Run a quick check before merging translation changes:

```bash
python3 -c "import pathlib; bad=[str(p) for p in pathlib.Path('.').rglob('*') if p.suffix in ('.json','.ts','.tsx','.css','.md') and 'node_modules' not in str(p) and chr(8212) in p.read_text(encoding='utf-8', errors='ignore')]; print(bad or 'clean')"
```

To add a locale: add the code to `i18n/routing.ts` (routing, `LOCALE_NAMES`,
`LOCALE_VOICE_LANG`), copy `messages/en.json` to `messages/<code>.json` and translate it, then
add the code to `NEXT_PUBLIC_SUPPORTED_LOCALES` in `.env.example` documentation.

## Pages and SEO

Author homepage, `/books`, `/books/<slug>`, `/about`, `/order`, `/resources`, `/contact`,
`/privacy`, `/terms`, each in every locale.

SEO includes per locale and per page metadata, canonical URLs, hreflang with `x-default`,
Open Graph and Twitter cards using static images in `public/og/`, JSON-LD `Person`, `Book`,
`ItemList`, `BreadcrumbList` and `FAQPage` schemas, an auto generated sitemap (`app/sitemap.ts`)
covering all pages, all locales and every book page, and `robots.txt`.

## Deploy (Vercel)

`vercel.json` pins region `cdg1` and sets security headers (frame options, content type sniffing,
referrer policy, HSTS and a restrictive permissions policy).

1. Push the branch and open a pull request.
2. Create a Vercel project from the repository, framework preset Next.js.
3. Add the environment variables above in the Vercel project settings.
4. Deploy. After merging to the production branch, production deployments follow automatically.

## Launch checklist (needs Amos Kenja input)

- [x] Book prices confirmed: Ksh 700 hardcopy (paperback) and Ksh 350 softcopy (ebook). The code fallbacks and Vercel env vars use 700/350. Sheet prices take over once the sheet is connected.
- [ ] Supply the real Paybill or Till number (`NEXT_PUBLIC_MPESA_PAYBILL` / `_TILL`)
- [x] WhatsApp and contact number confirmed as +254722381436 (`NEXT_PUBLIC_WHATSAPP_NUMBER=254722381436`)
- [ ] Supply Daraja production credentials and the public callback URL
- [ ] Connect `BOOKS_SHEET_CSV_URL` and confirm the bookshelf shows the sheet rows
- [ ] Set `EBOOK_DOWNLOAD_SECRET` and the private ebook file address, then test a paid download
- [x] Real author portrait supplied and cropped from the 20 December 2026 launch photographs into `public/images/author-portrait.jpg`, with headroom kept above the face
- [x] Real Hold the Little Hands cover supplied, cropped from the phone screenshot into `public/images/book-cover.jpg` and used on the bookshelf, book page and hero slideshow
- [x] Supplied poster artwork cropped into `public/images/hero-poster.jpg` without launch dates and used as the full bleed homepage hero background
- [x] Wide `public/images/hero-background.jpg` composed from the poster artwork so the hero background is positioned with clean heading space on the left
- [x] Calm page transitions, staggered hero entrance, smoother scroll reveals and button hover movement, all disabled for reduced motion preferences
- [ ] Add the ISBN when assigned (sheet `isbn` column or `NEXT_PUBLIC_BOOK_ISBN`)
- [ ] Add reCAPTCHA v3 and v2 keys
- [ ] Supply a sample chapter excerpt for `/resources` when ready (page currently shows a
      coming soon notice)

## Notes

- WhatsApp floating button: bottom right, 56px, prefilled with
  "Hello Amos, I would like to inquire about Hold the Little Hands".
- Voice tour button: bottom left, same size. Speaks a short guided tour in the visitor's locale
  (rate 0.95, pitch 1.1) using the browser speech synthesis voice for that language where
  available.
- Cookie consent key: `hold-little-hands-cookie-consent`.
- No invented reviews, claims or credentials are used anywhere on the site.
