import { describe, expect, it } from "vitest";
import { marketplaces } from "@/config/marketplaces";
import { t } from "@/lib/i18n";

describe("smoke", () => {
  it("has a 4x6 config stub for each marketplace", () => {
    for (const m of Object.values(marketplaces)) {
      expect(m.labelSize).toEqual({ widthIn: 4, heightIn: 6 });
    }
  });
  it("has a title for every page", () => {
    for (const p of Object.values(t.pages)) expect(p.title.length).toBeGreaterThan(0);
  });
});
