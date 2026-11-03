# Seller Toolkit: Project brief

## What we are building
A free, browser-based toolkit for small online sellers on **Meesho, Amazon and Flipkart** in India. A seller uploads a marketplace shipping-label PDF and gets, in one flow:

1. Cropped, sorted, print-ready labels (4x6)
2. A GST tax invoice for each order
3. Barcodes for their own stock

It is free for everyone. Revenue comes first from **ads** (Google AdSense), later from a **paid tier** and **affiliate links** (thermal printers, label paper, barcode scanners).

## Why this shape
- Free tools already exist for each chore separately (label croppers like SellerCrop and Q Crop Label, invoice makers like Vyapar and Refrens, barcode renderers). Plain cropping and plain invoicing are saturated.
- The gap we target: one flow that takes the label PDF and produces label + invoice + barcode together. Do not compete on plain cropping alone.
- Traffic will come almost entirely from Google search (queries like "Meesho label crop", "GST invoice generator"). So **SEO and page speed matter as much as the tool itself**.
- Marketplaces are adding their own seller tools, so keep the tool fast, multi-marketplace and simple.

## Users
Small sellers, roughly 10 to 200 orders a day, often on a phone, no accountant, low patience for learning software. Assume mid-range Android is a real target.

## Non-negotiable decisions
1. **Everything runs in the browser.** Label PDFs are read and processed client-side. No file upload to any server. No server-side PDF processing.
2. **We store no customer data.** No buyer names or addresses in analytics events, logs, `localStorage`, URLs or error reports. The only things saved on the device are the seller's own settings: GSTIN, business name and address, state, product catalogue (SKU, HSN, GST rate, price), invoice number series, and preferences. This keeps us clear of DPDP Act exposure (a customer name and address is personal data).
3. **No accounts, no login, no backend** in the MVP. Static site only.
4. **Free, no signup, no usage limits** in the MVP.
5. **Ads never sit in or beside the upload, preview or print area.** Limit ad units per page. Page speed and Core Web Vitals are protected.
6. **The seller, not the marketplace, issues the GST invoice**, so invoice output must be correct and carry a clear disclaimer that the seller is responsible for its accuracy.
7. **Never invent marketplace label layouts.** Label formats differ by marketplace and change over time. Ask the user for real sample label PDFs and build parsers from those. Keep each marketplace's layout in its own config file so a format change is a config edit.

## Tech stack
| Layer | Choice |
| --- | --- |
| Framework | Next.js, static export (`output: 'export'`), TypeScript (strict) |
| Styling | Tailwind CSS, no heavy UI kit |
| Read label PDFs | `pdfjs-dist` (text + positions) |
| Crop, merge, build PDFs | `pdf-lib` |
| Barcodes | `JsBarcode` (Code 128, EAN-13); `bwip-js` only if more formats are needed |
| Heavy work | Web Workers (keep the page responsive on large PDFs and low-end phones) |
| Saved settings | `localStorage` or IndexedDB |
| Hosting | Cloudflare Pages (or Vercel), static |
| Analytics | Plausible or GA4, configured so file contents and order data never reach it |
| Ads | Google AdSense plus a cookie-consent banner |
| Tests | Playwright, plus unit tests for parsers and tax math |

Verify current versions and licences of every library when installing. Do not add a library without saying why.

Known risk: if a marketplace label is an image with no text layer, `pdf.js` cannot read the fields. Detect this and fall back to manual entry. An OCR fallback (`tesseract.js`) is optional and later, because it is heavy.

## MVP features and priority
| Feature | Priority |
| --- | --- |
| Label crop and merge to 4x6 for Meesho, Flipkart, Amazon | P0 |
| Sort labels by courier or SKU | P0 |
| GST invoice generated from label data plus saved product details | P0 |
| Barcode generator (Code 128, EAN-13), single and CSV batch, for the seller's own stock | P1 |
| Invoice number series and saved templates (device-local) | P1 |
| Print layouts: thermal 4x6 and Avery sheets | P1 |
| Bulk runs, saved catalogue sync, ad-free mode | P2 (future paid features) |

**Out of scope for the MVP:** accounts, server storage, marketplace logins or API integration, GST return filing, order or inventory management, FNSKU generation (Amazon issues FNSKUs itself and prints those labels free from Seller Central).

## Core user flow
1. Seller lands from search, picks their marketplace.
2. Drops in one or more label PDFs. Nothing is uploaded.
3. Tool crops each label to 4x6, shows a preview, sorts by courier or SKU.
4. Seller enters product details once (GSTIN, SKU, HSN, GST rate, price). The tool pre-fills the invoice from label fields it can read.
5. Generates invoices, and barcodes if wanted.
6. Downloads one merged PDF and prints. Settings are saved on the device for next time.

## GST invoice requirements (verify before launch)
Fields: seller name and GSTIN, invoice number and date, HSN code and description, taxable value, GST rate, tax amount, total. Also expected: buyer details as available, place of supply, and the CGST+SGST versus IGST split depending on whether seller state and buyer state match. Invoice numbers run in a sequence. These come from secondary sources only. **Before launch, check the CGST Rules, 2017 on the CBIC site and have a CA review the template.** Put every tax rule in one isolated, unit-tested module so it is easy to correct.

## SEO and content (this is the main growth channel)
- One landing page per marketplace and tool, for example: Meesho label crop, Flipkart label crop, Amazon label crop, GST invoice generator for online sellers, barcode generator for sellers.
- Original how-to guides (AdSense rejects thin sites).
- Required pages: About, Contact, Privacy Policy, Terms, Disclaimer. These help AdSense approval and satisfy the DPDP-minded privacy stance.
- Technical SEO: server-rendered HTML for every page, unique titles and meta descriptions, canonical URLs, `sitemap.xml`, `robots.txt`, structured data (FAQ, HowTo, SoftwareApplication where valid), fast loading, mobile-first, accessible.
- Build so Hindi can be added later (do not hard-code strings in components), but ship English first.

## Monetization plan (for context; build in phases)
- Phase 1 ads: AdSense (no traffic minimum, needs original content).
- Better networks need traffic: Monumetric about 10,000 pageviews a month, Mediavine about 50,000 sessions a month, Ezoic reportedly 250,000 monthly users for new publishers since Feb 2026 (sources conflict; check directly).
- Ad income per 1,000 views is uncertain (sources range from about $1 to $3 up to Rs 40 to Rs 830). Do not build financial promises into the product.
- Later: paid tier (competitors charge from about Rs 229), affiliate links.

## Success targets (proposals)
10,000 monthly sessions within 3 months of launch; 40% of visitors finish a label-to-invoice run; AdSense approved by month 2; 25% of visitors return within 30 days by month 6; 2% free-to-paid conversion by month 9.

## Phase plan
| Phase | Name | Outcome | Gate to move on |
| --- | --- | --- | --- |
| 0 | Foundation | Next.js static site, layout, design basics, CI-style checks, test setup | Builds and deploys; Lighthouse mobile baseline recorded |
| 1 | Label tool | Upload, crop to 4x6, preview, sort, merge, download; Meesho first, then Flipkart and Amazon | Works on real sample labels for each marketplace |
| 2 | GST invoice | Seller settings, product catalogue, invoice generation, numbering, PDF output | Tax module unit-tested; template ready for CA review |
| 3 | Barcodes and print layouts | Barcode generator, CSV batch, thermal and Avery layouts | Prints correctly on a real printer |
| 4 | SEO pages and content | Landing pages, guides, legal pages, sitemap, structured data | Pages indexable; all required pages live |
| 5 | Ads, consent, analytics | AdSense placement outside the tool area, consent banner, privacy-safe analytics | Core Web Vitals still pass with ads |
| 6 | QA, performance, launch | Full test pass, low-end phone testing, deploy, Search Console, AdSense application | Launch checklist complete |
| Later | Paid tier | Bulk runs, saved catalogue, ad-free mode, payments | Only after the traffic gate in the PRD |

## Working rules for Claude Code
- Work one phase at a time. Do not build features from later phases.
- Before coding a phase, restate the plan in a few lines and list anything you need from me (sample PDFs, decisions).
- Keep changes small and runnable. After each phase: run type-check, lint, tests, and the production build, and report the results honestly, including failures.
- Never fabricate marketplace formats, tax rules or library APIs. If unsure, say so and ask or check the docs.
- No customer data in logs, analytics, storage or error messages. Treat this as a hard rule in every phase.
- Commit at the end of each phase with a clear message. Do not push unless I ask.

## Open questions (ask me before assuming)
- Brand name and domain
- Phone-first or laptop-first (affects layout and performance budget)
- Who does the CA review of the GST template
- Standalone brand or part of the POS product
