// Original how-to guides. Practical, general advice only. Anything about a marketplace's own
// rules is marked VERIFY for the site owner to confirm before publishing.

export interface Guide {
  slug: string;
  title: string;
  description: string;
  sections: { heading: string; paragraphs: string[]; list?: string[] }[];
  tool: string;
}

export const GUIDES: Guide[] = [
  {
    slug: "print-labels-on-thermal-printer",
    title: "How to print shipping labels on a thermal printer",
    description:
      "A practical checklist for printing 4x6 shipping labels cleanly on a thermal label printer: paper size, scaling and common problems.",
    tool: "meesho-label-crop",
    sections: [
      {
        heading: "Why labels print badly",
        paragraphs: [
          "Marketplace label PDFs are often laid out on a full A4 page with the real label in one corner. If you send that page to a 4x6 printer, the printer shrinks the whole page and the barcode becomes small and hard to scan.",
          "The fix is to keep only the label area and place it on a 4x6 inch page. That is what the label crop tool on this site does, inside your browser.",
        ],
      },
      {
        heading: "Set up your printer once",
        paragraphs: [
          "Do these steps in the printer's driver or your browser's print dialog:",
        ],
        list: [
          "Set the paper size to 4 x 6 inch (sometimes listed as 100 x 150 mm).",
          "Set scale to 100% or Actual size. Turn off Fit to page.",
          "Set margins to None or Minimum.",
          "Pick the correct media type: label with gaps, not continuous, if your roll has gaps.",
          "Run your printer's label calibration if labels drift.",
        ],
      },
      {
        heading: "Quick fixes",
        paragraphs: [],
        list: [
          "Label cut off at the edge: reduce the trim percentages a little, or check the printer's paper size.",
          "Label tiny on the page: increase the trim until only the label shows in the preview.",
          "Faint print: raise the darkness setting and clean the print head.",
          "Barcode will not scan: print at 100% and avoid scaling after cropping.",
        ],
      },
      {
        heading: "Before you ship",
        paragraphs: [
          "Scan one printed barcode with your phone before printing a whole batch. Also check what your marketplace and courier accept for label format and size. VERIFY with your seller support, as these rules differ and change.",
        ],
      },
    ],
  },
  {
    slug: "make-gst-invoice-for-online-sales",
    title: "How to make a GST invoice for online sales",
    description:
      "What a GST tax invoice for an online order usually contains, how CGST, SGST and IGST differ, and how to generate invoices in bulk.",
    tool: "gst-invoice-generator",
    sections: [
      {
        heading: "What goes on the invoice",
        paragraphs: [
          "A tax invoice normally shows the seller's name, address and GSTIN, a unique invoice number and date, the buyer's details, a description of each item with its HSN code, the taxable value, the GST rate and amount, and the total. VERIFY the exact list against the CGST Rules, 2017 or ask your accountant, because this guide is general information and not tax advice.",
        ],
      },
      {
        heading: "CGST + SGST or IGST?",
        paragraphs: [
          "If you and the place of supply are in the same state, the tax is normally split equally into CGST and SGST. If they are in different states, it is normally charged as IGST. The tool decides this from your GSTIN's state code and the buyer's state code, and shows only the relevant columns.",
        ],
      },
      {
        heading: "Selling price already includes GST",
        paragraphs: [
          "Marketplace selling prices are usually what the buyer pays, so GST is inside the price. The tool can work backwards: taxable value = price x 100 / (100 + rate). Untick the option if your prices are before tax.",
        ],
      },
      {
        heading: "Invoice numbers",
        paragraphs: [
          "Numbers should run in a sequence and not repeat. The tool keeps your prefix and next number on your device and moves it on after each batch. Keep to the length and character limits your accountant confirms.",
        ],
      },
      {
        heading: "Privacy",
        paragraphs: [
          "The buyer's name and address are used only to draw the PDF in your browser and are discarded straight after. Only your own business details, product list and invoice series are saved, on your device.",
        ],
      },
    ],
  },
  {
    slug: "print-product-barcodes",
    title: "How to print product barcodes for your own stock",
    description:
      "Choose between Code 128 and EAN-13, print barcodes at the right size on thermal rolls or A4 label sheets, and avoid common scanning problems.",
    tool: "barcode-generator",
    sections: [
      {
        heading: "Code 128 or EAN-13?",
        paragraphs: [
          "Code 128 can hold letters and numbers, so it suits internal SKUs and bin locations. EAN-13 holds exactly 13 digits and is the retail product code format; its last digit is a check digit that scanners use to catch errors.",
          "Use EAN-13 only with numbers you are entitled to use. Retail EANs are normally issued through GS1. VERIFY your marketplace's barcode requirements before relying on a self-made code.",
        ],
      },
      {
        heading: "Printing at the right size",
        paragraphs: [
          "Barcodes scan reliably only at their intended size and with clear white space around them.",
        ],
        list: [
          "Print at 100% / Actual size, never Fit to page.",
          "Do not stretch or squash the barcode.",
          "Use a dark ink or thermal print on a plain light label.",
          "Test-scan one label before printing a full sheet.",
        ],
      },
      {
        heading: "Using a CSV for many products",
        paragraphs: [
          "Make a spreadsheet with the columns sku, value and copies, save it as CSV and load it into the tool. Each row becomes the number of labels in the copies column.",
        ],
      },
      {
        heading: "Amazon FNSKU",
        paragraphs: [
          "Amazon issues FNSKU codes itself and lets you print those labels from Seller Central. This tool does not create FNSKUs.",
        ],
      },
    ],
  },
];

export const getGuide = (slug: string) => GUIDES.find((g) => g.slug === slug);
