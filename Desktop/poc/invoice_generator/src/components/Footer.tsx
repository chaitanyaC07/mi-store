import Link from "next/link";
import { GUIDES } from "@/content/guides";
import { t, type PageSlug } from "@/lib/i18n";

const tools: PageSlug[] = [
  "meesho-label-crop",
  "flipkart-label-crop",
  "amazon-label-crop",
  "gst-invoice-generator",
  "barcode-generator",
];
const info: PageSlug[] = ["about", "contact", "privacy", "terms", "disclaimer"];

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link
        href={href}
        className="inline-block py-1 text-slate-700 underline-offset-4 hover:underline"
      >
        {children}
      </Link>
    </li>
  );
}

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-50 text-sm">
      <nav
        aria-label={t.nav.footer}
        className="mx-auto grid max-w-5xl gap-8 px-4 py-10 sm:grid-cols-3"
      >
        <div>
          <h2 className="font-semibold text-slate-900">{t.footer.tools}</h2>
          <ul className="mt-2">
            {tools.map((s) => (
              <FooterLink key={s} href={`/${s}/`}>
                {t.pages[s].title}
              </FooterLink>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-semibold text-slate-900">{t.footer.guides}</h2>
          <ul className="mt-2">
            {GUIDES.map((g) => (
              <FooterLink key={g.slug} href={`/guides/${g.slug}/`}>
                {g.title}
              </FooterLink>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-semibold text-slate-900">{t.footer.legal}</h2>
          <ul className="mt-2">
            {info.map((s) => (
              <FooterLink key={s} href={`/${s}/`}>
                {t.pages[s].title}
              </FooterLink>
            ))}
          </ul>
        </div>
      </nav>
      <p className="mx-auto max-w-5xl px-4 pb-10 text-slate-600">
        {t.footer.rights} Not affiliated with Meesho, Flipkart or Amazon.
      </p>
    </footer>
  );
}
