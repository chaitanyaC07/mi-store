# Vyvastha Seller Toolkit

Free, browser-only tools for Meesho / Flipkart / Amazon sellers: label crop (4x6), GST invoices, barcodes.
Static Next.js export. No backend, no accounts, no uploads. See `CLAUDE.md` for the brief.

## Run

    npm install --maxsockets=3   # lower concurrency avoids flaky TLS errors on some networks
    npm run dev -- -p 5001       # http://localhost:5001

## Build, test

    npm run build                # static site in ./out
    npm run lint && npm run typecheck
    npm test                     # Vitest: tax, GSTIN, EAN-13, CSV, layouts, analytics allow-list
    npm run e2e                  # Playwright against ./out (run build first; npx playwright install chromium once)

## Optional environment variables (build time)

| Variable                                                 | Effect                                                        |
| -------------------------------------------------------- | ------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`                                   | Canonical URLs, sitemap, structured data                      |
| `NEXT_PUBLIC_ADSENSE_CLIENT`, `NEXT_PUBLIC_ADSENSE_SLOT` | Enables one AdSense slot per content page, only after consent |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`                           | Enables Plausible analytics, only after consent               |

When set, mirror the extra origins into `public/_headers` (the CSP in `src/app/layout.tsx` already adds them).
Put your AdSense publisher line in `public/ads.txt`.

## Layout

- `src/lib/tax` all GST rules (isolated for CA review), `src/lib/pdf` PDF read/crop/invoice/barcodes
- `src/lib/storage` device-local settings only, `src/lib/analytics` allow-listed events
- `src/config/marketplaces` per-marketplace config stubs (need real sample labels)
- `src/content` tool copy, guides, legal drafts; UI strings in `src/lib/i18n/en.ts`
