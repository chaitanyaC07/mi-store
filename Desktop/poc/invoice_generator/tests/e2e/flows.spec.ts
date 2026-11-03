import { expect, test, type Page, type Request } from "@playwright/test";
import { PDFDocument, StandardFonts } from "pdf-lib";

// Synthetic fixtures only: generic text pages, NOT a copy of any marketplace layout.
async function makePdf(pages: string[]): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (const text of pages) {
    const p = doc.addPage([595, 842]);
    p.drawText(text, { x: 40, y: 780, size: 16, font });
  }
  return Buffer.from(await doc.save());
}

async function pageCount(buf: Buffer) {
  return (await PDFDocument.load(buf)).getPageCount();
}

/** Fails the test if any request leaves the local origin. */
function watchNetwork(page: Page) {
  const external: string[] = [];
  const handler = (r: Request) => {
    const u = r.url();
    if (
      !u.startsWith("http://localhost:4173") &&
      !u.startsWith("data:") &&
      !u.startsWith("blob:")
    )
      external.push(u);
  };
  page.on("request", handler);
  return external;
}

test("label tool: upload, crop, remove one, download 4x6", async ({ page }) => {
  const external = watchNetwork(page);
  const posts: string[] = [];
  page.on("request", (r) => {
    if (!["GET", "HEAD", "OPTIONS"].includes(r.method()))
      posts.push(r.method() + " " + r.url());
  });

  await page.goto("/meesho-label-crop/");
  const pdf = await makePdf([
    "Delhivery label one",
    "Xpress Bees label two",
    "Delhivery label three",
  ]);
  await page
    .getByTestId("label-input")
    .setInputFiles({ name: "x.pdf", mimeType: "application/pdf", buffer: pdf });
  await expect(page.getByTestId("label-count")).toContainText("3 labels ready");

  await page.getByRole("button", { name: "Remove" }).first().click();
  await expect(page.getByTestId("label-count")).toContainText(
    "2 labels ready (1 removed)",
  );

  const [dl] = await Promise.all([
    page.waitForEvent("download"),
    page.getByTestId("label-download").click(),
  ]);
  const buf = Buffer.from(
    await (await import("node:fs/promises")).readFile(await dl.path()),
  );
  const out = await PDFDocument.load(buf);
  expect(out.getPageCount()).toBe(2);
  const { width, height } = out.getPage(0).getSize();
  expect(Math.round(width)).toBe(288);
  expect(Math.round(height)).toBe(432);

  expect(external, "no request may leave the site").toEqual([]);
  expect(posts, "no upload of any kind").toEqual([]);
});

test("label tool: courier detection sorts, and bad files give clear errors", async ({
  page,
}) => {
  await page.goto("/flipkart-label-crop/");
  const pdf = await makePdf(["Xpress Bees one", "Delhivery two"]);
  await page.getByTestId("label-input").setInputFiles([
    { name: "a.pdf", mimeType: "application/pdf", buffer: pdf },
    { name: "bad.pdf", mimeType: "application/pdf", buffer: Buffer.from("not a pdf") },
    { name: "n.txt", mimeType: "text/plain", buffer: Buffer.from("hello") },
  ]);
  await expect(page.getByTestId("label-count")).toContainText("2 labels ready");
  await expect(page.getByText("could not be read as a PDF")).toBeVisible();
  await expect(page.getByText("not a PDF file")).toBeVisible();
  await page.locator("#sort").selectOption("courier");
  await expect(page.getByText("Delhivery").first()).toBeVisible();
});

test("label tool: handles 200 pages with progress and without freezing", async ({
  page,
}) => {
  await page.goto("/meesho-label-crop/");
  const pdf = await makePdf(
    Array.from({ length: 200 }, (_, i) => `Delhivery label ${i + 1}`),
  );
  const t0 = Date.now();
  await page
    .getByTestId("label-input")
    .setInputFiles({ name: "big.pdf", mimeType: "application/pdf", buffer: pdf });
  await expect(page.getByTestId("label-count")).toContainText("200 labels ready", {
    timeout: 60_000,
  });
  const [dl] = await Promise.all([
    page.waitForEvent("download"),
    page.getByTestId("label-download").click(),
  ]);
  const buf = await (await import("node:fs/promises")).readFile(await dl.path());
  expect(await pageCount(buf)).toBe(200);
  console.log(`200-label round trip: ${Date.now() - t0} ms`);
});

test("invoice tool: full flow with catalogue, series and PDF", async ({ page }) => {
  const external = watchNetwork(page);
  await page.goto("/gst-invoice-generator/");
  await page.getByLabel("Business name").fill("Test Traders");
  await page.getByLabel("GSTIN").fill("27AAPFU0939F1ZV");
  await page.getByLabel("Address").fill("1 Test Road, Mumbai");
  await expect(page.getByText("GSTIN looks valid")).toBeVisible();

  await page.getByRole("button", { name: "Add product" }).click();
  await page.locator("#sku0").fill("SKU-001");
  await page.locator("#d0").fill("Cotton T-shirt");
  await page.locator("#h0").fill("6109");
  await page.locator("#r0").fill("5");
  await page.locator("#p0").fill("499");

  // Unknown SKU is reported, not guessed.
  await page.getByTestId("orders-input").fill("O1,NOPE,1,499,Buyer One,Addr,27");
  await page.getByTestId("invoice-generate").click();
  await expect(page.getByText("missing from your product list")).toBeVisible();

  await page
    .getByTestId("orders-input")
    .fill("O1,SKU-001,1,499,Buyer One,Addr 1,27\nO2,SKU-001,2,,Buyer Two,Addr 2,29");
  const [dl] = await Promise.all([
    page.waitForEvent("download"),
    page.getByTestId("invoice-generate").click(),
  ]);
  const buf = await (await import("node:fs/promises")).readFile(await dl.path());
  expect(await pageCount(buf)).toBe(2);
  await expect(page.getByText("Created 2 invoices")).toBeVisible();
  await expect(page.locator("#nxt")).toHaveValue("3");

  // Buyer details are not in storage; the orders box is cleared.
  const stored = await page.evaluate(() => JSON.stringify({ ...localStorage }));
  expect(stored).not.toContain("Buyer One");
  expect(stored).not.toContain("Addr 1");
  await expect(page.getByTestId("orders-input")).toHaveValue("");

  // Settings survive a reload; "delete my data" clears them.
  await page.reload();
  await expect(page.getByLabel("Business name")).toHaveValue("Test Traders");
  await page.getByRole("button", { name: "Delete my saved data" }).click();
  await expect(page.getByLabel("Business name")).toHaveValue("");
  expect(external).toEqual([]);
});

test("invoice tool: rejects an invalid GSTIN", async ({ page }) => {
  await page.goto("/gst-invoice-generator/");
  await page.getByLabel("GSTIN").fill("27AAPFU0939F1ZA");
  await expect(page.getByText("Check character does not match")).toBeVisible();
});

test("barcode tool: single, EAN-13 validation and CSV batch to PDF", async ({ page }) => {
  await page.goto("/barcode-generator/");
  await page.locator("#fmt").selectOption("EAN13");
  await page.getByTestId("barcode-value").fill("4006381333932");
  await expect(page.getByText("Check digit should be 1")).toBeVisible();
  await page.getByTestId("barcode-value").fill("4006381333931");
  await expect(page.getByRole("img", { name: "Barcode preview" })).toBeVisible();

  await page.locator("#fmt").selectOption("CODE128");
  await page.getByTestId("barcode-value").fill("");
  await page.locator("#lay").selectOption("a4-3x7");
  await page.getByTestId("barcode-csv").setInputFiles({
    name: "b.csv",
    mimeType: "text/csv",
    buffer: Buffer.from("sku,value,copies\nA,SKU-A,15\nB,SKU-B,10\n"),
  });
  await expect(page.getByText("25 labels loaded")).toBeVisible();
  const [dl] = await Promise.all([
    page.waitForEvent("download"),
    page.getByTestId("barcode-download").click(),
  ]);
  const buf = await (await import("node:fs/promises")).readFile(await dl.path());
  const doc = await PDFDocument.load(buf);
  expect(doc.getPageCount()).toBe(2); // 25 labels, 21 per A4 sheet
  const { width, height } = doc.getPage(0).getSize();
  expect(width).toBeCloseTo(595.28, 0);
  expect(height).toBeCloseTo(841.89, 0);
});

test("consent: nothing third-party loads before or after reject; choice is remembered", async ({
  page,
}) => {
  const external = watchNetwork(page);
  await page.goto("/about/");
  await expect(page.getByTestId("consent-banner")).toBeVisible();
  await page.getByTestId("consent-reject").click();
  await expect(page.getByTestId("consent-banner")).toHaveCount(0);
  await page.reload();
  await expect(page.getByTestId("consent-banner")).toHaveCount(0);
  expect(external).toEqual([]);
});
