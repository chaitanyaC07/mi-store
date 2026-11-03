import { InfoPageView } from "@/components/InfoPageView";
import { getInfo } from "@/content/legal";
import { pageMetadata } from "@/lib/seo";

const p = getInfo("about");
export const metadata = pageMetadata("/about/", p.title, p.description);

export default function Page() {
  return <InfoPageView slug="about" />;
}
