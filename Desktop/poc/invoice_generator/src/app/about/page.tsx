import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/PlaceholderPage";
import { t } from "@/lib/i18n";

export const metadata: Metadata = {
  title: t.pages["about"].title,
  description: t.pages["about"].blurb,
};

export default function Page() {
  return <PlaceholderPage slug="about" />;
}
