import Link from "next/link";
import { t, type PageSlug } from "@/lib/i18n";

const marketplaces: PageSlug[] = [
  "meesho-label-crop",
  "flipkart-label-crop",
  "amazon-label-crop",
];
const others: PageSlug[] = ["gst-invoice-generator", "barcode-generator"];

function Card({ slug }: { slug: PageSlug }) {
  return (
    <li>
      <Link
        href={`/${slug}/`}
        className="block rounded-lg border border-gray-300 p-4 hover:border-gray-900"
      >
        <span className="font-semibold">{t.pages[slug].title}</span>
        <span className="mt-1 block text-sm text-gray-600">{t.pages[slug].blurb}</span>
      </Link>
    </li>
  );
}

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      <h1 className="text-3xl font-bold leading-tight">{t.home.title}</h1>
      <p className="mt-3 max-w-2xl text-gray-700">{t.home.intro}</p>

      <h2 className="mt-8 text-xl font-semibold">{t.home.pickMarketplace}</h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-3">
        {marketplaces.map((s) => (
          <Card key={s} slug={s} />
        ))}
      </ul>

      <h2 className="mt-8 text-xl font-semibold">{t.home.otherTools}</h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {others.map((s) => (
          <Card key={s} slug={s} />
        ))}
      </ul>

      <section className="mt-8 rounded-lg bg-gray-50 p-4">
        <h2 className="font-semibold">{t.home.privacyTitle}</h2>
        <p className="mt-1 text-sm text-gray-700">{t.home.privacyBody}</p>
      </section>
    </div>
  );
}
