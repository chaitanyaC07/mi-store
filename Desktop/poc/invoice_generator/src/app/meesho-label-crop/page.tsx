import { LabelTool } from "@/components/LabelTool";
import { ToolPage } from "@/components/ToolPage";
import { TOOLS } from "@/content/tools";
import { pageMetadata } from "@/lib/seo";

const c = TOOLS["meesho-label-crop"];
export const metadata = pageMetadata("/meesho-label-crop/", c.metaTitle, c.description);

export default function Page() {
  return (
    <ToolPage slug="meesho-label-crop">
      <LabelTool marketplace="meesho" />
    </ToolPage>
  );
}
