import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/PlaceholderPage";
import { t } from "@/lib/i18n";

export const metadata: Metadata = {
  title: t.pages["meesho-label-crop"].title,
  description: t.pages["meesho-label-crop"].blurb,
};

export default function Page() {
  return <PlaceholderPage slug="meesho-label-crop" />;
}
