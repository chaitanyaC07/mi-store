import { InfoPageView } from "@/components/InfoPageView";
import { getInfo } from "@/content/legal";
import { pageMetadata } from "@/lib/seo";

const p = getInfo("terms");
export const metadata = pageMetadata("/terms/", p.title, p.description);

export default function Page() {
  return <InfoPageView slug="terms" />;
}
