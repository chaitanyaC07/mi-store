import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/PlaceholderPage";
import { t } from "@/lib/i18n";

export const metadata: Metadata = {
  title: t.pages["gst-invoice-generator"].title,
  description: t.pages["gst-invoice-generator"].blurb,
};

export default function Page() {
  return <PlaceholderPage slug="gst-invoice-generator" />;
}
