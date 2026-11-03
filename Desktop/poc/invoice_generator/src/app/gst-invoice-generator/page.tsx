import { InvoiceTool } from "@/components/InvoiceTool";
import { ToolPage } from "@/components/ToolPage";
import { TOOLS } from "@/content/tools";
import { pageMetadata } from "@/lib/seo";

const c = TOOLS["gst-invoice-generator"];
export const metadata = pageMetadata(
  "/gst-invoice-generator/",
  c.metaTitle,
  c.description,
);

export default function Page() {
  return (
    <ToolPage slug="gst-invoice-generator">
      <InvoiceTool />
    </ToolPage>
  );
}
