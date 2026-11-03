import Link from "next/link";
import { Breadcrumbs } from "@/components/Seo";
import { Notice } from "@/components/ui";
import { getInfo, type InfoPage } from "@/content/legal";

export function InfoPageView({ slug }: { slug: InfoPage["slug"] }) {
  const p = getInfo(slug);
  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-8">
      <Breadcrumbs trail={[{ name: p.title, href: `/${slug}/` }]} />
      <h1 className="text-3xl font-bold tracking-tight">{p.title}</h1>
      {p.draft && (
        <div className="mt-4">
          <Notice tone="warn">
            Draft text. A lawyer should review this page before launch.
          </Notice>
        </div>
      )}
      {p.sections.map((s) => (
        <section key={s.heading} className="mt-6">
          <h2 className="text-xl font-semibold">{s.heading}</h2>
          {s.paragraphs.map((para) => (
            <p key={para} className="mt-2 text-slate-800">
              {para}
            </p>
          ))}
        </section>
      ))}
      <p className="mt-8 text-sm">
        <Link href="/" className="text-indigo-700 underline">
          Back to the tools
        </Link>
      </p>
    </article>
  );
}
