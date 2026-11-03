// All user-facing text lives here so another language file (e.g. hi.ts) can be added later.
export const en = {
  brand: { name: "Vyvastha", tagline: "Seller Toolkit" },
  nav: {
    home: "Home",
    skip: "Skip to content",
    menu: "Main navigation",
    footer: "Footer navigation",
  },
  home: {
    title: "Free label, invoice and barcode tools for online sellers",
    intro:
      "Upload your Meesho, Flipkart or Amazon shipping-label PDF and get print-ready 4x6 labels, GST invoices and barcodes. Everything runs in your browser. Your files are never uploaded.",
    pickMarketplace: "Pick your marketplace",
    otherTools: "More tools",
    privacyTitle: "Your files stay on your device",
    privacyBody:
      "Label PDFs are processed locally in your browser. We do not store buyer names or addresses.",
  },
  pages: {
    "meesho-label-crop": {
      title: "Meesho label crop",
      blurb: "Crop and sort Meesho shipping labels to 4x6.",
    },
    "flipkart-label-crop": {
      title: "Flipkart label crop",
      blurb: "Crop and sort Flipkart shipping labels to 4x6.",
    },
    "amazon-label-crop": {
      title: "Amazon label crop",
      blurb: "Crop and sort Amazon shipping labels to 4x6.",
    },
    "gst-invoice-generator": {
      title: "GST invoice generator",
      blurb: "Make GST invoices for your online orders.",
    },
    "barcode-generator": {
      title: "Barcode generator",
      blurb: "Create Code 128 and EAN-13 barcodes for your own stock.",
    },
    about: { title: "About", blurb: "About this project." },
    contact: { title: "Contact", blurb: "How to reach us." },
    privacy: { title: "Privacy Policy", blurb: "How we handle your data." },
    terms: { title: "Terms of Use", blurb: "Terms for using this site." },
    disclaimer: { title: "Disclaimer", blurb: "Important notices." },
  },
  placeholder: {
    tool: "This tool is coming soon. This page is a placeholder.",
    legal:
      "PLACEHOLDER: this is not real legal text. Final wording will be written and reviewed before launch.",
    page: "PLACEHOLDER: content for this page will be added later.",
  },
  footer: {
    rights: "Free tool. No signup. Files never leave your browser.",
    tools: "Tools",
    legal: "Legal",
    guides: "Guides",
  },
  consent: {
    text: "We use cookies for ads and anonymous usage statistics only if you agree. Your label files and order data are never uploaded or shared either way.",
    accept: "Accept",
    reject: "Reject",
    more: "Privacy policy",
  },
  labelTool: {
    title: "Label crop tool",
    reading: "Reading your PDF...",
    building: "Building your 4x6 PDF...",
    drop: "Drop label PDFs here, or tap to choose",
    dropHint: "PDF only. Files stay in your browser and are never uploaded.",
    notPdf: "This is not a PDF file.",
    unreadable: "This file could not be read as a PDF.",
    tooBig: (mb: number) => `This file is larger than ${mb} MB.`,
    buildFailed: "Could not build the PDF. Check the crop settings and try again.",
    noPreset: (m: string) =>
      `Ready-made crop settings for ${m} labels are not included yet, because they must be built from real sample labels. Adjust the crop below until the preview shows only the label, then download. Your settings are remembered on this device.`,
    settings: "Crop and sort settings",
    grid: "Labels on each source page",
    gridHint: "Use this if one page holds several labels.",
    cropTop: "Trim top (%)",
    cropBottom: "Trim bottom (%)",
    cropLeft: "Trim left (%)",
    cropRight: "Trim right (%)",
    sortBy: "Sort labels by",
    keyPattern: "Custom text pattern (optional)",
    keyHint:
      "A regular expression. The first capture group, or the whole match, is used as the sort key (for example a SKU).",
    rescan:
      "The pattern is applied when a PDF is added. Clear and add the file again after changing it.",
    imageOnly: (n: number) =>
      `${n} page(s) have no readable text (they are images). They are still cropped, but courier and sort fields could not be read.`,
    count: (kept: number, removed: number) =>
      `${kept} label${kept === 1 ? "" : "s"} ready${removed ? ` (${removed} removed)` : ""}`,
    previewLimit: (n: number) =>
      `Previews show the first ${n} labels. All labels are included in the download.`,
    unknownCourier: "Courier not detected",
    remove: "Remove",
    restore: "Restore",
    clear: "Start over",
    download: "Download 4x6 PDF",
  },
  invoiceTool: {
    title: "GST invoice tool",
    disclaimer:
      "You, the seller, issue this invoice and are responsible for its accuracy (GSTIN, HSN, rates, amounts). This tool is not tax advice. Have an accountant check the format before you rely on it.",
    sellerTitle: "Your business",
    businessName: "Business name",
    gstin: "GSTIN",
    gstinOk: "GSTIN looks valid. State is taken from it.",
    address: "Address",
    deleteData: "Delete my saved data",
    storageNote:
      "Saved only on this device: your business details, product list and invoice series. Buyer details are never saved.",
    deleted: "Your saved data was deleted from this device.",
    catalogueTitle: "Product list",
    addProduct: "Add product",
    importCsv: "Import CSV",
    exportCsv: "Export CSV",
    removeProduct: "Remove this product",
    catalogueEmpty:
      "Add each product once (SKU, HSN, GST rate, price). CSV columns: sku, description, hsn, gst_rate, price.",
    seriesTitle: "Invoice numbers",
    prefix: "Prefix",
    nextNumber: "Next number",
    padding: "Digits",
    nextIs: "Next invoice:",
    ordersTitle: "Orders",
    ordersHelp:
      "Paste or type one line per item. Buyer details are used only to draw the PDF, then discarded. Lines with the same order_id become one invoice.",
    ordersLabel: "Orders (CSV)",
    defaultState: "Buyer state when a line has none",
    defaultStateHint: "Decides CGST + SGST (same state) versus IGST (different state).",
    inclusive: "Prices already include GST",
    template: "Download CSV template",
    attachLabels: "Optional: attach labels PDF",
    labelsAttached: "Labels PDF attached (click to change)",
    attachNote:
      "If attached, the output is label 1, invoice 1, label 2, invoice 2... matched by position only, so keep both in the same order.",
    missingSkus:
      "These SKUs are not in your product list. Add them, fill in HSN and rate, then generate again:",
    errSeller: "Enter your business name and address.",
    errGstin: "Enter a valid 15-character GSTIN.",
    errNoOrders: "Add at least one order line.",
    errUnknownSku: "Some SKUs are missing from your product list.",
    errState: (row: number) =>
      `Line ${row}: buyer state code is missing or not a valid GST state code.`,
    errRow: (row: number) => `Line ${row}: quantity or price is not valid.`,
    errBuild: "Could not build the invoice PDF.",
    generate: "Generate invoices",
    working: "Working...",
    done: (n: number, total: string) =>
      `Created ${n} invoice${n === 1 ? "" : "s"}, total Rs ${total}.`,
  },
  barcodeTool: {
    title: "Barcode generator",
    ownStock:
      "For your own stock barcodes. Amazon issues FNSKU labels itself and prints them free from Seller Central; this tool does not create FNSKUs, but it can draw a code you already have.",
    format: "Barcode type",
    layout: "Print layout",
    layoutHint: (n: number) => `${n} per page`,
    value: "Value",
    caption: "Caption (optional)",
    copies: "Copies",
    previewEmpty: "Enter a valid value to see the barcode",
    csvTitle: "Batch from CSV",
    csvHelp:
      "Columns: sku, value, copies (header row optional). Up to 500 copies per row.",
    chooseCsv: "Choose CSV file",
    csvLoaded: (n: number) => `${n} labels loaded from CSV.`,
    nothing: "Enter a value or load a CSV first.",
    tooMany: (n: number) => `Please make at most ${n} labels at once.`,
    failed: "Could not build the barcode PDF.",
    unverified:
      "This sheet layout uses published dimensions that have not been checked against the manufacturer's datasheet. Print one test page on plain paper and hold it against a label sheet first.",
    download: (n: number) => `Download PDF (${n} label${n === 1 ? "" : "s"})`,
    working: "Working...",
    printNote: 'Print at 100% / Actual size. Turn off "fit to page" so sizes stay exact.',
  },
} as const;

export type Strings = typeof en;
export type PageSlug = keyof Strings["pages"];
