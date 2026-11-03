import { expect, test } from "@playwright/test";

const routes = [
  "meesho-label-crop",
  "flipkart-label-crop",
  "amazon-label-crop",
  "gst-invoice-generator",
  "barcode-generator",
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
    await expect(page.locator(`main a[href="/${r}/"]`)).toBeVisible();
  }
});

for (const r of routes) {
  test(`/${r}/ renders`, async ({ page }) => {
    const res = await page.goto(`/${r}/`);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
}
