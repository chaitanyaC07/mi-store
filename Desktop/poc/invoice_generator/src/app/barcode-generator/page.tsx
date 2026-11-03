import { BarcodeTool } from "@/components/BarcodeTool";
import { ToolPage } from "@/components/ToolPage";
import { TOOLS } from "@/content/tools";
import { pageMetadata } from "@/lib/seo";

const c = TOOLS["barcode-generator"];
export const metadata = pageMetadata("/barcode-generator/", c.metaTitle, c.description);

export default function Page() {
  return (
    <ToolPage slug="barcode-generator">
      <BarcodeTool />
    </ToolPage>
  );
}
