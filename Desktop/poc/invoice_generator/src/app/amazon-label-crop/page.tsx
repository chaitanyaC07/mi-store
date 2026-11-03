import { LabelTool } from "@/components/LabelTool";
import { ToolPage } from "@/components/ToolPage";
import { TOOLS } from "@/content/tools";
import { pageMetadata } from "@/lib/seo";

const c = TOOLS["amazon-label-crop"];
export const metadata = pageMetadata("/amazon-label-crop/", c.metaTitle, c.description);

export default function Page() {
  return (
    <ToolPage slug="amazon-label-crop">
      <LabelTool marketplace="amazon" />
    </ToolPage>
  );
}
