import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/PlaceholderPage";
import { t } from "@/lib/i18n";

export const metadata: Metadata = {
  title: t.pages["flipkart-label-crop"].title,
  description: t.pages["flipkart-label-crop"].blurb,
};

export default function Page() {
  return <PlaceholderPage slug="flipkart-label-crop" />;
}
