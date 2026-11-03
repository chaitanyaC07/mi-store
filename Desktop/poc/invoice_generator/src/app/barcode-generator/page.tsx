import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/PlaceholderPage";
import { t } from "@/lib/i18n";

export const metadata: Metadata = {
  title: t.pages["barcode-generator"].title,
  description: t.pages["barcode-generator"].blurb,
};

export default function Page() {
  return <PlaceholderPage slug="barcode-generator" />;
}
