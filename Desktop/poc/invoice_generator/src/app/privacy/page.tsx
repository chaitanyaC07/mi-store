import { InfoPageView } from "@/components/InfoPageView";
import { getInfo } from "@/content/legal";
import { pageMetadata } from "@/lib/seo";

const p = getInfo("privacy");
export const metadata = pageMetadata("/privacy/", p.title, p.description);

export default function Page() {
  return <InfoPageView slug="privacy" />;
}
