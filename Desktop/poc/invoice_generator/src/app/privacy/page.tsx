import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/PlaceholderPage";
import { t } from "@/lib/i18n";

export const metadata: Metadata = {
  title: t.pages["privacy"].title,
  description: t.pages["privacy"].blurb,
};

export default function Page() {
  return <PlaceholderPage slug="privacy" />;
}
