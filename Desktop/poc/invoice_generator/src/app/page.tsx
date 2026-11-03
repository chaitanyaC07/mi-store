import Link from "next/link";
import { JsonLd } from "@/components/Seo";
import { site } from "@/config/site";
import { t, type PageSlug } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "/",
  "Free Label Crop, GST Invoice and Barcode Tools for Online Sellers",
  t.home.intro,
);

const marketplaces: { slug: PageSlug; mark: string; tone: string }[] = [
  { slug: "meesho-label-crop", mark: "M", tone: "bg-fuchsia-100 text-fuchsia-800" },
  { slug: "flipkart-label-crop", mark: "F", tone: "bg-sky-100 text-sky-800" },
  { slug: "amazon-label-crop", mark: "A", tone: "bg-amber-100 text-amber-800" },
];
const others: { slug: PageSlug; mark: string }[] = [
  { slug: "gst-invoice-generator", mark: "GST" },
  { slug: "barcode-generator", mark: "|||" },
];
const steps = [
  {
    n: "1",
    h: "Drop your label PDF",
    p: "Pick your marketplace and add the PDF you downloaded.",
  },
  {
    n: "2",
    h: "Crop, sort, invoice",
    p: "Get clean 4x6 labels, plus GST invoices and barcodes if you need them.",
  },
  {
    n: "3",
    h: "Download and print",
    p: "One PDF, ready for your thermal printer. Settings are remembered.",
  },
];

export default function Home() {
  return (
    <>
      <section className="bg-gradient-to-b from-indigo-50 to-white">
        <div className="mx-auto max-w-5xl px-4 pb-10 pt-10 sm:pt-16">
          <p className="inline-block rounded-full bg-white px-3 py-1 text-xs font-semibold text-indigo-700 shadow-sm">
            Free. No signup. Files stay on your device.
          </p>
          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">
            {t.home.title}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-700">{t.home.intro}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/meesho-label-crop/"
              className="inline-flex min-h-12 items-center rounded-xl bg-indigo-600 px-6 font-semibold text-white shadow hover:bg-indigo-700"
            >
              Crop my labels
            </Link>
            <Link
              href="/gst-invoice-generator/"
              className="inline-flex min-h-12 items-center rounded-xl border border-slate-300 bg-white px-6 font-semibold text-slate-900 hover:bg-slate-50"
            >
              Make GST invoices
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-5xl px-4">
        <h2 className="text-xl font-bold">{t.home.pickMarketplace}</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-3">
          {marketplaces.map((m) => (
            <li key={m.slug}>
              <Link
                href={`/${m.slug}/`}
                className="flex h-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-indigo-400 hover:shadow"
              >
                <span
                  aria-hidden="true"
                  className={`grid size-12 shrink-0 place-items-center rounded-xl text-xl font-bold ${m.tone}`}
                >
                  {m.mark}
                </span>
                <span>
                  <span className="block font-semibold">{t.pages[m.slug].title}</span>
                  <span className="block text-sm text-slate-600">
                    {t.pages[m.slug].blurb}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <h2 className="mt-10 text-xl font-bold">{t.home.otherTools}</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {others.map((o) => (
            <li key={o.slug}>
              <Link
                href={`/${o.slug}/`}
                className="flex h-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-indigo-400 hover:shadow"
              >
                <span
                  aria-hidden="true"
                  className="grid size-12 shrink-0 place-items-center rounded-xl bg-emerald-100 text-sm font-bold text-emerald-800"
                >
                  {o.mark}
                </span>
                <span>
                  <span className="block font-semibold">{t.pages[o.slug].title}</span>
                  <span className="block text-sm text-slate-600">
                    {t.pages[o.slug].blurb}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <h2 className="mt-10 text-xl font-bold">How it works</h2>
        <ol className="mt-3 grid gap-3 sm:grid-cols-3">
          {steps.map((s) => (
            <li key={s.n} className="rounded-2xl bg-slate-50 p-4">
              <span className="grid size-8 place-items-center rounded-full bg-indigo-600 text-sm font-bold text-white">
                {s.n}
              </span>
              <p className="mt-2 font-semibold">{s.h}</p>
              <p className="text-sm text-slate-700">{s.p}</p>
            </li>
          ))}
        </ol>

        <section className="mt-10 rounded-2xl bg-emerald-50 p-5">
          <h2 className="font-bold text-emerald-950">{t.home.privacyTitle}</h2>
          <p className="mt-1 text-emerald-950">{t.home.privacyBody}</p>
        </section>
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: `${site.name} ${site.tagline}`,
          url: site.url,
        }}
      />
    </>
  );
}
