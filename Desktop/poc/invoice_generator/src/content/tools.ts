// Copy for the tool landing pages. Written to be accurate about what the tool does today.
// Claims about marketplace rules are deliberately avoided; items marked VERIFY need checking.

export interface Faq {
  q: string;
  a: string;
}

export interface ToolContent {
  slug: string;
  title: string;
  metaTitle: string;
  description: string;
  lead: string;
  steps: string[];
  faqs: Faq[];
  related: string[];
}

const privacyFaq: Faq = {
  q: "Are my files uploaded anywhere?",
  a: "No. Your PDFs and order details are processed inside your browser tab. This site has no server that receives them, and we do not store buyer names or addresses.",
};

const cropSteps = (m: string) => [
  `Download your ${m} shipping-label PDF from your seller panel.`,
  "Drop the PDF (or several) onto the upload box.",
  "Check the preview. If extra space or other content shows, increase the trim percentages until only the label remains. Your settings are remembered on this device.",
  "Choose how to sort (original order, detected courier, or a text pattern), and remove any label you do not need.",
  "Download the 4x6 PDF and print it at 100% scale on your thermal printer.",
];

const cropFaqs = (m: string): Faq[] => [
  privacyFaq,
  {
    q: `Does this have ready-made settings for ${m} labels?`,
    a: "Not yet. Layouts differ between marketplaces and change over time, so we only add built-in presets that are built and tested from real sample labels. Until then you set the trim yourself once and the tool remembers it.",
  },
  {
    q: "What if my PDF has labels as pictures?",
    a: "The tool still crops and prints them. It just cannot read text from picture-only pages, so courier detection and text sort will not work on those pages. It tells you how many pages are affected.",
  },
  {
    q: "What size is the output?",
    a: "Every label is placed on a 4 x 6 inch page, scaled to fit without stretching, ready for a standard thermal label printer.",
  },
  {
    q: "Is it free?",
    a: "Yes. There is no signup and no usage limit. The site may show ads on content pages.",
  },
];

export const TOOLS: Record<string, ToolContent> = {
  "meesho-label-crop": {
    slug: "meesho-label-crop",
    title: "Meesho label crop",
    metaTitle: "Meesho Label Crop to 4x6 - Free, Private PDF Tool",
    description:
      "Crop and sort Meesho shipping label PDFs to 4x6 for thermal printers. Free, no signup, and your files never leave your browser.",
    lead: "Turn your Meesho shipping-label PDF into clean 4x6 labels ready for a thermal printer. It runs entirely in your browser.",
    steps: cropSteps("Meesho"),
    faqs: cropFaqs("Meesho"),
    related: [
      "gst-invoice-generator",
      "barcode-generator",
      "print-labels-on-thermal-printer",
    ],
  },
  "flipkart-label-crop": {
    slug: "flipkart-label-crop",
    title: "Flipkart label crop",
    metaTitle: "Flipkart Label Crop to 4x6 - Free, Private PDF Tool",
    description:
      "Crop and sort Flipkart shipping label PDFs to 4x6 for thermal printers. Free, no signup, and your files never leave your browser.",
    lead: "Turn your Flipkart shipping-label PDF into clean 4x6 labels ready for a thermal printer. It runs entirely in your browser.",
    steps: cropSteps("Flipkart"),
    faqs: cropFaqs("Flipkart"),
    related: [
      "gst-invoice-generator",
      "barcode-generator",
      "print-labels-on-thermal-printer",
    ],
  },
  "amazon-label-crop": {
    slug: "amazon-label-crop",
    title: "Amazon label crop",
    metaTitle: "Amazon Shipping Label Crop to 4x6 - Free, Private PDF Tool",
    description:
      "Crop and sort Amazon shipping label PDFs to 4x6 for thermal printers. Free, no signup, and your files never leave your browser.",
    lead: "Turn your Amazon shipping-label PDF into clean 4x6 labels ready for a thermal printer. It runs entirely in your browser.",
    steps: cropSteps("Amazon"),
    faqs: cropFaqs("Amazon"),
    related: [
      "gst-invoice-generator",
      "barcode-generator",
      "print-labels-on-thermal-printer",
    ],
  },
  "gst-invoice-generator": {
    slug: "gst-invoice-generator",
    title: "GST invoice generator",
    metaTitle: "GST Invoice Generator for Online Sellers - Free, Private",
    description:
      "Make GST tax invoices for your online orders in bulk. Free, no signup, with CGST+SGST or IGST worked out for you. Buyer details are never stored.",
    lead: "Create GST tax invoices for your marketplace orders in one go. Save your business details and product list once; buyer details stay in memory only.",
    steps: [
      "Enter your business name, address and GSTIN once. They are saved on this device only.",
      "Add your products: SKU, description, HSN code, GST rate and price. You can import a CSV.",
      "Set your invoice number prefix and starting number.",
      "Paste your orders as CSV lines (download the template to see the columns).",
      "Generate. The PDF downloads and the next invoice number moves on automatically.",
    ],
    faqs: [
      privacyFaq,
      {
        q: "Who issues the invoice?",
        a: "You do. As the seller you are responsible for the accuracy of every invoice, including GSTIN, HSN codes, rates and amounts. This tool only helps you draw the PDF and is not tax advice.",
      },
      {
        q: "How is CGST + SGST versus IGST decided?",
        a: "If the buyer's state code matches your GSTIN's state, tax is split into CGST and SGST. Otherwise it is IGST. The tax rules sit in one reviewed module. VERIFY with your accountant.",
      },
      {
        q: "Can it read the order from my label PDF?",
        a: "Not yet. Reading fields from a label needs a layout built from real samples. For now you paste the order lines.",
      },
      {
        q: "Are Hindi names supported on the PDF?",
        a: "Not yet. The PDF uses a standard Latin font, so characters outside it appear as a question mark.",
      },
    ],
    related: [
      "meesho-label-crop",
      "barcode-generator",
      "make-gst-invoice-for-online-sales",
    ],
  },
  "barcode-generator": {
    slug: "barcode-generator",
    title: "Barcode generator",
    metaTitle: "Barcode Generator for Sellers - Code 128, EAN-13, CSV Batch",
    description:
      "Create Code 128 and EAN-13 barcodes for your own stock and print them on thermal labels or A4 sheets. Free, with CSV batch and exact print sizes.",
    lead: "Make barcodes for your own products, one at a time or from a CSV, sized exactly for thermal rolls or A4 label sheets.",
    steps: [
      "Pick Code 128 (letters and numbers) or EAN-13 (13 digits, check digit verified).",
      "Choose your print layout: thermal 4x6, thermal 50 x 25 mm, or an A4 label sheet.",
      "Type a value, or load a CSV with the columns sku, value, copies.",
      "Download the PDF and print at 100% / Actual size.",
    ],
    faqs: [
      {
        q: "Does this create Amazon FNSKU labels?",
        a: "No. Amazon issues FNSKUs itself and prints those labels from Seller Central. This tool is for your own stock barcodes, though it can draw a code you already have.",
      },
      {
        q: "Does EAN-13 check the last digit?",
        a: "Yes. If the 13th digit is wrong, the tool tells you the correct one.",
      },
      {
        q: "Will it print at the right size?",
        a: "The PDF uses exact millimetre sizes. Print at 100% scale. Sheet layouts marked unverified should be test-printed on plain paper first.",
      },
    ],
    related: ["meesho-label-crop", "gst-invoice-generator", "print-product-barcodes"],
  },
};
