// Single place for brand details. Change here, not in components.
export const site = {
  name: "Vyvastha",
  tagline: "Seller Toolkit",
  // Set NEXT_PUBLIC_SITE_URL at build time once the domain is decided.
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com",
  // Optional third-party IDs. When unset, the matching script is never loaded.
  adsenseClient: process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? "",
  adsenseSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT ?? "",
  plausibleDomain: process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN ?? "",
} as const;
