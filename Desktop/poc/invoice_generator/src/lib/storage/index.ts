// Device-local storage of the SELLER'S OWN settings only.
// Never store buyer names/addresses, label text, file names or order data here.

export interface SellerProfile {
  businessName: string;
  address: string;
  gstin: string;
  stateCode: string;
}

export interface CatalogueItem {
  sku: string;
  description: string;
  hsn: string;
  ratePercent: number;
  /** Default unit price in paise. */
  pricePaise: number;
}

export interface SeriesSetting {
  prefix: string;
  next: number;
  padding: number;
}

export interface LabelPrefs {
  grid: string;
  insetTop: number;
  insetRight: number;
  insetBottom: number;
  insetLeft: number;
  sortBy: "page" | "courier" | "key";
  keyRegex: string;
}

const KEYS = {
  seller: "vy.seller",
  catalogue: "vy.catalogue",
  series: "vy.series",
  labelPrefs: "vy.labelPrefs",
  consent: "vy.consent",
} as const;

export const DEFAULT_SELLER: SellerProfile = {
  businessName: "",
  address: "",
  gstin: "",
  stateCode: "",
};
export const DEFAULT_SERIES: SeriesSetting = { prefix: "INV-", next: 1, padding: 4 };
export const DEFAULT_LABEL_PREFS: LabelPrefs = {
  grid: "1x1",
  insetTop: 0,
  insetRight: 0,
  insetBottom: 0,
  insetLeft: 0,
  sortBy: "page",
  keyRegex: "",
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? ({ ...(fallback as object), ...JSON.parse(raw) } as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: settings simply will not persist */
  }
}

export const loadSeller = () => read(KEYS.seller, DEFAULT_SELLER);
export const saveSeller = (v: SellerProfile) => write(KEYS.seller, v);
export const loadSeries = () => read(KEYS.series, DEFAULT_SERIES);
export const saveSeries = (v: SeriesSetting) => write(KEYS.series, v);
export const loadLabelPrefs = () => read(KEYS.labelPrefs, DEFAULT_LABEL_PREFS);
export const saveLabelPrefs = (v: LabelPrefs) => write(KEYS.labelPrefs, v);

export function loadCatalogue(): CatalogueItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEYS.catalogue);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
export const saveCatalogue = (v: CatalogueItem[]) => write(KEYS.catalogue, v);

export type ConsentChoice = "granted" | "denied" | null;
export function loadConsent(): ConsentChoice {
  if (typeof window === "undefined") return null;
  const v = window.localStorage.getItem(KEYS.consent);
  return v === "granted" || v === "denied" ? v : null;
}
export function saveConsent(v: "granted" | "denied") {
  try {
    window.localStorage.setItem(KEYS.consent, v);
  } catch {
    /* blocked storage: choice applies to this page view only */
  }
}

/** "Delete my data": removes every key this app has written. */
export function clearAllData() {
  for (const k of Object.values(KEYS)) window.localStorage.removeItem(k);
}
