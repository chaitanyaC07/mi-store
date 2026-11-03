import { LabelTool } from "@/components/LabelTool";
import { ToolPage } from "@/components/ToolPage";
import { TOOLS } from "@/content/tools";
import { pageMetadata } from "@/lib/seo";

const c = TOOLS["flipkart-label-crop"];
export const metadata = pageMetadata("/flipkart-label-crop/", c.metaTitle, c.description);

export default function Page() {
  return (
    <ToolPage slug="flipkart-label-crop">
      <LabelTool marketplace="flipkart" />
    </ToolPage>
  );
}
