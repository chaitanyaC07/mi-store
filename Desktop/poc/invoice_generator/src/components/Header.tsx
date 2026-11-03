import Link from "next/link";
import { t } from "@/lib/i18n";

const links = [
  { href: "/meesho-label-crop/", label: "Labels" },
  { href: "/gst-invoice-generator/", label: "Invoices" },
  { href: "/barcode-generator/", label: "Barcodes" },
  { href: "/guides/", label: "Guides" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-2">
        <Link href="/" className="flex items-center gap-2 py-1 font-bold text-slate-900">
          <span
            aria-hidden="true"
            className="grid size-8 place-items-center rounded-lg bg-indigo-600 text-sm text-white"
          >
            V
          </span>
          <span>
            {t.brand.name}{" "}
            <span className="hidden font-normal text-slate-600 md:inline">
              {t.brand.tagline}
            </span>
          </span>
        </Link>
        <nav aria-label={t.nav.menu} className="flex items-center gap-1 overflow-x-auto">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
