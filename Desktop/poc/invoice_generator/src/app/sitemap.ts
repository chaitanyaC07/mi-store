import type { MetadataRoute } from "next";
import { GUIDES } from "@/content/guides";
import { INFO_PAGES } from "@/content/legal";
import { TOOLS } from "@/content/tools";
import { site } from "@/config/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    ...Object.keys(TOOLS).map((s) => `/${s}/`),
    "/guides/",
    ...GUIDES.map((g) => `/guides/${g.slug}/`),
    ...INFO_PAGES.map((p) => `/${p.slug}/`),
  ];
  return paths.map((p) => ({ url: `${site.url}${p}` }));
}
