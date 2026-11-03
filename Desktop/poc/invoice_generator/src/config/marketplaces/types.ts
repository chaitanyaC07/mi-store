export type MarketplaceId = "meesho" | "flipkart" | "amazon";

export interface MarketplaceConfig {
  id: MarketplaceId;
  labelSize: { widthIn: number; heightIn: number };
  // Crop boxes, field locations and detection rules come in Phase 1 from real samples.
}
