import { amazon } from "./amazon";
import { flipkart } from "./flipkart";
import { meesho } from "./meesho";

export const marketplaces = { meesho, flipkart, amazon } as const;
export type { MarketplaceConfig, MarketplaceId } from "./types";
