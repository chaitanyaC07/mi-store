import { expect, test } from "@playwright/test";

const routes = [
  "meesho-label-crop",
  "flipkart-label-crop",
  "amazon-label-crop",
  "gst-invoice-generator",
  "barcode-generator",
  "guides",
  "guides/print-labels-on-thermal-printer",
  "guides/make-gst-invoice-for-online-sales",
  "guides/print-product-barcodes",
  "about",
  "contact",
  "privacy",
  "terms",
  "disclaimer",
];

test("home links to the three marketplace pages", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  for (const r of routes.slice(0, 3)) {
    await expect(page.locator(`main a[href="/${r}/"]`).first()).toBeVisible();
  }
});

for (const r of routes) {
  test(`/${r}/ renders with one h1, a title and a canonical`, async ({ page }) => {
    const res = await page.goto(`/${r}/`);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    expect((await page.title()).length).toBeGreaterThan(10);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  });
}

test("sitemap and robots exist", async ({ request }) => {
  const s = await request.get("/sitemap.xml");
  expect(s.status()).toBe(200);
  expect(await s.text()).toContain("/meesho-label-crop/");
  const r = await request.get("/robots.txt");
  expect(await r.text()).toContain("Sitemap:");
});

test("content is in the static HTML, not only rendered by JavaScript", async ({
  request,
}) => {
  const html = await (await request.get("/gst-invoice-generator/")).text();
  expect(html).toContain("Frequently asked questions");
  expect(html).toContain("application/ld+json");
  expect(html).toContain("FAQPage");
});
