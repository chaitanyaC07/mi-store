import Link from "next/link";
import { t, type PageSlug } from "@/lib/i18n";

const tools: PageSlug[] = [
  "meesho-label-crop",
  "flipkart-label-crop",
  "amazon-label-crop",
  "gst-invoice-generator",
  "barcode-generator",
];
const info: PageSlug[] = ["about", "contact", "privacy", "terms", "disclaimer"];

function Links({ slugs }: { slugs: PageSlug[] }) {
  return (
    <ul className="mt-2 space-y-1">
      {slugs.map((s) => (
        <li key={s}>
          <Link
            href={`/${s}/`}
            className="inline-block py-1 underline-offset-4 hover:underline"
          >
            {t.pages[s].title}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Footer() {
  return (
    <footer className="mt-12 border-t border-gray-200 bg-gray-50 text-sm">
      <nav
        aria-label={t.nav.footer}
        className="mx-auto grid max-w-5xl gap-6 px-4 py-8 sm:grid-cols-2"
      >
        <div>
          <h2 className="font-semibold">{t.footer.tools}</h2>
          <Links slugs={tools} />
        </div>
        <div>
          <h2 className="font-semibold">{t.footer.legal}</h2>
          <Links slugs={info} />
        </div>
      </nav>
      <p className="mx-auto max-w-5xl px-4 pb-8 text-gray-600">{t.footer.rights}</p>
    </footer>
  );
}
