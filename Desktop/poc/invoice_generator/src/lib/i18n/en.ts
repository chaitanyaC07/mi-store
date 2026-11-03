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
  },
} as const;

export type Strings = typeof en;
export type PageSlug = keyof Strings["pages"];
