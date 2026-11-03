import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/PlaceholderPage";
import { t } from "@/lib/i18n";

export const metadata: Metadata = {
  title: t.pages["contact"].title,
  description: t.pages["contact"].blurb,
};

export default function Page() {
  return <PlaceholderPage slug="contact" />;
}
