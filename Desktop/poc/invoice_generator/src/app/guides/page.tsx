import Link from "next/link";
import { Breadcrumbs } from "@/components/Seo";
import { Card } from "@/components/ui";
import { GUIDES } from "@/content/guides";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "/guides/",
  "Seller Guides: Labels, GST Invoices and Barcodes",
  "Practical how-to guides for small online sellers: printing shipping labels, making GST invoices and printing product barcodes.",
);

export default function GuidesIndex() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8">
      <Breadcrumbs trail={[{ name: "Guides", href: "/guides/" }]} />
      <h1 className="text-3xl font-bold tracking-tight">Seller guides</h1>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {GUIDES.map((g) => (
          <li key={g.slug}>
            <Link href={`/guides/${g.slug}/`}>
              <Card className="h-full hover:border-indigo-400">
                <h2 className="font-semibold">{g.title}</h2>
                <p className="mt-1 text-sm text-slate-700">{g.description}</p>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
