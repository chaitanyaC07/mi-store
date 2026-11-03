import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/PlaceholderPage";
import { t } from "@/lib/i18n";

export const metadata: Metadata = {
  title: t.pages["amazon-label-crop"].title,
  description: t.pages["amazon-label-crop"].blurb,
};

export default function Page() {
  return <PlaceholderPage slug="amazon-label-crop" />;
}
