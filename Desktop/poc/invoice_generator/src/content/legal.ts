// DRAFT text. Must be reviewed by a lawyer before launch. Facts below describe how the site is
// built today; update them if analytics, ads or storage change.

export interface InfoPage {
  slug: "about" | "contact" | "privacy" | "terms" | "disclaimer";
  title: string;
  description: string;
  draft: boolean;
  sections: { heading: string; paragraphs: string[] }[];
}

export const INFO_PAGES: InfoPage[] = [
  {
    slug: "about",
    title: "About",
    description:
      "What this free seller toolkit is and why it works entirely in your browser.",
    draft: false,
    sections: [
      {
        heading: "What this is",
        paragraphs: [
          "Vyvastha Seller Toolkit is a free set of tools for small online sellers in India: crop and sort shipping labels to 4x6, make GST invoices, and print barcodes for your own stock.",
          "We built it because these jobs are usually done in separate tools, one at a time, often with uploads of customer data to someone else's server.",
        ],
      },
      {
        heading: "How it works",
        paragraphs: [
          "Everything runs in your web browser. Your label PDFs and order details are never uploaded to us. There is no account and no login. The only things saved are your own settings, on your own device.",
        ],
      },
      {
        heading: "How it is paid for",
        paragraphs: [
          "The tools are free. The site may show advertising on content pages and may later offer optional paid features. Ads never appear inside the tools.",
        ],
      },
    ],
  },
  {
    slug: "contact",
    title: "Contact",
    description: "How to contact the Vyvastha Seller Toolkit team.",
    draft: true,
    sections: [
      {
        heading: "Get in touch",
        paragraphs: [
          "For questions, bug reports or label formats we do not support yet, please email us. Please do not send files containing real customer names or addresses.",
          "PLACEHOLDER: the contact email address will be added here before launch.",
        ],
      },
    ],
  },
  {
    slug: "privacy",
    title: "Privacy Policy",
    description:
      "How Vyvastha Seller Toolkit handles your data: files stay in your browser and no customer data is stored.",
    draft: true,
    sections: [
      {
        heading: "Your files",
        paragraphs: [
          "Label PDFs, order lines and invoices are processed inside your browser. They are not uploaded to our servers or to any third party. Buyer names and addresses are used only in your device's memory to draw the PDF and are discarded afterwards.",
        ],
      },
      {
        heading: "What is saved on your device",
        paragraphs: [
          "Only your own settings are saved in your browser's local storage: business name, address, GSTIN and state, your product list (SKU, HSN, GST rate, price), invoice number series, crop and print preferences, and your cookie choice. You can delete all of it with the Delete my saved data button in the invoice tool or by clearing site data in your browser.",
        ],
      },
      {
        heading: "Cookies, ads and analytics",
        paragraphs: [
          "Advertising and analytics are off until you accept the cookie banner. If you accept, Google AdSense may show ads on content pages and set cookies, and a privacy-focused analytics script may count page views and which tool was used. Analytics events contain only: page view, tool started, tool completed, which feature was used (crop, invoice or barcode), and the marketplace chosen. They never contain file names, label text, SKUs or buyer details.",
          "If you reject, no ad or analytics scripts are loaded.",
        ],
      },
      {
        heading: "Your rights and contact",
        paragraphs: [
          "Because we do not collect or store personal data about you or your customers on our servers, there is nothing for us to hold or delete on your behalf. For questions, see the Contact page.",
          "PLACEHOLDER: this draft must be reviewed by a lawyer, including for the Digital Personal Data Protection Act, 2023, before launch.",
        ],
      },
    ],
  },
  {
    slug: "terms",
    title: "Terms of Use",
    description: "Terms for using Vyvastha Seller Toolkit.",
    draft: true,
    sections: [
      {
        heading: "Use of the tools",
        paragraphs: [
          "You may use the tools free of charge for your own business. You are responsible for checking every output (labels, invoices and barcodes) before you use or send it.",
        ],
      },
      {
        heading: "No warranty",
        paragraphs: [
          "The tools are provided as is, without any promise that they are error free or suitable for a particular purpose. We are not liable for losses from using them, including from printing errors, rejected shipments or incorrect tax on an invoice.",
        ],
      },
      {
        heading: "Changes",
        paragraphs: [
          "We may change or stop the tools at any time. PLACEHOLDER: this draft must be reviewed by a lawyer before launch.",
        ],
      },
    ],
  },
  {
    slug: "disclaimer",
    title: "Disclaimer",
    description: "Important notices about tax, marketplaces and accuracy.",
    draft: true,
    sections: [
      {
        heading: "Not tax or legal advice",
        paragraphs: [
          "Information and tools on this site are general help only and are not tax, accounting or legal advice. The seller, not this site and not any marketplace, issues the GST invoice and is responsible for its accuracy. Ask a qualified accountant to review your invoice format and rates.",
        ],
      },
      {
        heading: "Not affiliated with marketplaces",
        paragraphs: [
          "Meesho, Flipkart and Amazon are trademarks of their owners. This site is independent and is not affiliated with, endorsed by or sponsored by them. Label formats are set by the marketplaces and can change without notice.",
        ],
      },
      {
        heading: "Affiliate links",
        paragraphs: [
          "If we later add links to products such as printers or label paper, we may earn a commission, and we will say so next to the link.",
        ],
      },
    ],
  },
];

export const getInfo = (slug: InfoPage["slug"]) =>
  INFO_PAGES.find((p) => p.slug === slug)!;
