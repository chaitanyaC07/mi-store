import Link from "next/link";
import type { ReactNode } from "react";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs, JsonLd } from "@/components/Seo";
import { Card } from "@/components/ui";
import { GUIDES } from "@/content/guides";
import { TOOLS } from "@/content/tools";
import { site } from "@/config/site";
import { t, type PageSlug } from "@/lib/i18n";

/** Tool first (above the fold), then how-to, FAQ and privacy promise. Ads sit only below. */
export function ToolPage({ slug, children }: { slug: string; children: ReactNode }) {
  const c = TOOLS[slug];
  const url = `${site.url}/${slug}/`;
  return (
    <article className="mx-auto w-full max-w-4xl px-4 py-6">
      <Breadcrumbs trail={[{ name: c.title, href: `/${slug}/` }]} />
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">{c.title}</h1>
      <p className="mt-2 max-w-2xl text-slate-700">{c.lead}</p>

      <div className="mt-6">{children}</div>

      <section className="mt-12" aria-labelledby="how">
        <h2 id="how" className="text-xl font-semibold">
          How to use it
        </h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-slate-800">
          {c.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </section>

      <section className="mt-8 rounded-2xl bg-emerald-50 p-5" aria-labelledby="priv">
        <h2 id="priv" className="font-semibold text-emerald-950">
          {t.home.privacyTitle}
        </h2>
        <p className="mt-1 text-sm text-emerald-950">{t.home.privacyBody}</p>
      </section>

      <AdSlot />

      <section className="mt-8" aria-labelledby="faq">
        <h2 id="faq" className="text-xl font-semibold">
          Frequently asked questions
        </h2>
        <div className="mt-3 space-y-2">
          {c.faqs.map((f) => (
            <details
              key={f.q}
              className="group rounded-lg border border-slate-200 bg-white p-4"
            >
              <summary className="cursor-pointer font-medium">{f.q}</summary>
              <p className="mt-2 text-sm text-slate-700">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mt-8" aria-labelledby="rel">
        <h2 id="rel" className="text-xl font-semibold">
          Related
        </h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-3">
          {c.related.map((r) => {
            const guide = GUIDES.find((g) => g.slug === r);
            const href = guide ? `/guides/${r}/` : `/${r}/`;
            const title = guide ? guide.title : t.pages[r as PageSlug].title;
            return (
              <li key={r}>
                <Link href={href}>
                  <Card className="h-full text-sm font-medium hover:border-indigo-400">
                    {title}
                  </Card>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: c.faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "HowTo",
          name: `How to use the ${c.title} tool`,
          step: c.steps.map((s, i) => ({
            "@type": "HowToStep",
            position: i + 1,
            text: s,
          })),
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: `${site.name} ${c.title}`,
          applicationCategory: "BusinessApplication",
          operatingSystem: "Any (web browser)",
          url,
          offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
        }}
      />
    </article>
  );
}
