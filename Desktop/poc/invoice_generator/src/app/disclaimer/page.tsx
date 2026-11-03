import { InfoPageView } from "@/components/InfoPageView";
import { getInfo } from "@/content/legal";
import { pageMetadata } from "@/lib/seo";

const p = getInfo("disclaimer");
export const metadata = pageMetadata("/disclaimer/", p.title, p.description);

export default function Page() {
  return <InfoPageView slug="disclaimer" />;
}
