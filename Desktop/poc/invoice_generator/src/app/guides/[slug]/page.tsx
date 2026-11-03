import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, JsonLd } from "@/components/Seo";
import { GUIDES, getGuide } from "@/content/guides";
import { TOOLS } from "@/content/tools";
import { site } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const g = getGuide(slug);
  return g ? pageMetadata(`/guides/${slug}/`, g.title, g.description) : {};
}

export default async function GuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const g = getGuide(slug);
  if (!g) notFound();
  const tool = TOOLS[g.tool];
  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-8">
      <Breadcrumbs
        trail={[
          { name: "Guides", href: "/guides/" },
          { name: g.title, href: `/guides/${g.slug}/` },
        ]}
      />
      <h1 className="text-3xl font-bold tracking-tight">{g.title}</h1>
      <p className="mt-2 text-slate-700">{g.description}</p>
      {g.sections.map((s) => (
        <section key={s.heading} className="mt-6">
          <h2 className="text-xl font-semibold">{s.heading}</h2>
          {s.paragraphs.map((p) => (
            <p key={p} className="mt-2 text-slate-800">
              {p}
            </p>
          ))}
          {s.list && (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-800">
              {s.list.map((li) => (
                <li key={li}>{li}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
      <AdSlot />
      <p className="mt-8 rounded-2xl bg-indigo-50 p-4 text-sm">
        Try it now:{" "}
        <Link href={`/${tool.slug}/`} className="font-semibold text-indigo-700 underline">
          {tool.title}
        </Link>{" "}
        (free, runs in your browser).
      </p>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: g.title,
          description: g.description,
          mainEntityOfPage: `${site.url}/guides/${g.slug}/`,
          author: { "@type": "Organization", name: `${site.name} ${site.tagline}` },
        }}
      />
    </article>
  );
}
