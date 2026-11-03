import { t, type PageSlug } from "@/lib/i18n";

const LEGAL: PageSlug[] = ["privacy", "terms", "disclaimer"];
const INFO: PageSlug[] = ["about", "contact"];

export function PlaceholderPage({ slug }: { slug: PageSlug }) {
  const page = t.pages[slug];
  const note = LEGAL.includes(slug)
    ? t.placeholder.legal
    : INFO.includes(slug)
      ? t.placeholder.page
      : t.placeholder.tool;
  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold">{page.title}</h1>
      <p className="mt-2 text-gray-600">{page.blurb}</p>
      <p
        role="note"
        className="mt-6 rounded border border-amber-300 bg-amber-50 p-3 text-amber-900"
      >
        {note}
      </p>
    </article>
  );
}
