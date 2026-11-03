# Vyvastha Seller Toolkit

Free, browser-only tools for Meesho / Flipkart / Amazon sellers: label crop, GST invoices, barcodes.
Static Next.js export. No backend, no accounts, no file uploads. See `CLAUDE.md` for the full brief.

Status: Phase 0 (foundation). Tool pages are placeholders.

## Run

```
npm install --maxsockets=3   # lower concurrency avoids flaky TLS errors on some networks
npm run dev                  # http://localhost:3000
```

## Build

```
npm run build                # static site in ./out
```

## Test

```
npm run lint
npm run typecheck
npm test                     # Vitest unit tests (tests/unit)
npm run build && npm run e2e # Playwright against ./out (tests/e2e, first run: npx playwright install chromium)
npm run format               # Prettier
```

## Layout

- `src/app` pages, `src/components` UI, `src/lib` pure logic (pdf, tax, barcode, storage, i18n)
- `src/config/marketplaces` one config per marketplace, `src/content` guides (later)
- All UI strings live in `src/lib/i18n/en.ts`; brand details in `src/config/site.ts`
- CSP: meta tag in `src/app/layout.tsx` (production only) and headers in `public/_headers`

## Note

`~/.npmrc` may set `legacy-peer-deps=true`, so peers like `vite` (needed by Vitest) are listed explicitly in devDependencies.
