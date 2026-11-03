// Privacy-safe analytics. Only the events and values below can ever be sent.
// No file names, label text, SKUs, buyer data or free text is accepted: anything outside
// the allow-list is dropped, and tests assert this.
import { loadConsent } from "@/lib/storage";

export const ALLOWED_EVENTS = ["tool_started", "tool_completed", "feature_used"] as const;
export type AllowedEvent = (typeof ALLOWED_EVENTS)[number];

export const ALLOWED_PROPS: Record<string, readonly string[]> = {
  marketplace: ["meesho", "flipkart", "amazon", "none"],
  feature: ["crop", "invoice", "barcode"],
};

export type EventProps = { marketplace?: string; feature?: string };

/** Returns a sanitised payload, or null if the event/props are not on the allow-list. */
export function sanitizeEvent(
  name: string,
  props: EventProps = {},
): { name: AllowedEvent; props: Record<string, string> } | null {
  if (!(ALLOWED_EVENTS as readonly string[]).includes(name)) return null;
  const clean: Record<string, string> = {};
  for (const [k, v] of Object.entries(props)) {
    const allowed = ALLOWED_PROPS[k];
    if (!allowed || typeof v !== "string" || !allowed.includes(v)) return null;
    clean[k] = v;
  }
  return { name: name as AllowedEvent, props: clean };
}

declare global {
  interface Window {
    plausible?: (name: string, opts?: { props?: Record<string, string> }) => void;
  }
}

export function track(name: AllowedEvent, props: EventProps = {}) {
  if (typeof window === "undefined" || loadConsent() !== "granted") return;
  const e = sanitizeEvent(name, props);
  if (e && window.plausible) window.plausible(e.name, { props: e.props });
}
