import type { Metadata } from "next";
import { site } from "@/config/site";

export function pageMetadata(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: `${site.name} ${site.tagline}`,
      type: "website",
      locale: "en_IN",
    },
    twitter: { card: "summary", title, description },
  };
}
