import { describe, expect, it } from "vitest";
import { sanitizeEvent } from "@/lib/analytics";

describe("analytics allow-list", () => {
  it("accepts only the permitted events and values", () => {
    expect(sanitizeEvent("tool_started", { marketplace: "meesho" })).toEqual({
      name: "tool_started",
      props: { marketplace: "meesho" },
    });
    expect(sanitizeEvent("feature_used", { feature: "crop" })).not.toBeNull();
  });

  it("drops unknown events", () => {
    expect(sanitizeEvent("pageview_with_filename")).toBeNull();
  });

  it("rejects any property or value outside the allow-list (file names, SKUs, buyer data)", () => {
    const bad: Record<string, unknown>[] = [
      { filename: "labels.pdf" },
      { marketplace: "my-secret-shop" },
      { feature: "crop", sku: "SKU-1" },
      { marketplace: "Rahul Sharma, 12 Street" },
    ];
    for (const props of bad) {
      expect(sanitizeEvent("tool_started", props as never)).toBeNull();
    }
  });
});
