import { InfoPageView } from "@/components/InfoPageView";
import { getInfo } from "@/content/legal";
import { pageMetadata } from "@/lib/seo";

const p = getInfo("contact");
export const metadata = pageMetadata("/contact/", p.title, p.description);

export default function Page() {
  return <InfoPageView slug="contact" />;
}
