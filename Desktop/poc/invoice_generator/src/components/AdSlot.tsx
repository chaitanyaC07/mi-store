"use client";

import { useEffect, useRef, useState } from "react";
import { loadConsent } from "@/lib/storage";
import { site } from "@/config/site";
import { CONSENT_EVENT } from "@/components/ConsentManager";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * One fixed-height ad slot. Renders nothing unless AdSense IDs are configured, and loads only
 * after consent. Only place this on content pages, never in or near the tool area.
 */
export function AdSlot() {
  const [on, setOn] = useState(false);
  const pushed = useRef(false);
  const enabled = Boolean(site.adsenseClient && site.adsenseSlot);

  useEffect(() => {
    if (!enabled) return;
    const check = () => setOn(loadConsent() === "granted");
    check();
    window.addEventListener(CONSENT_EVENT, check);
    return () => window.removeEventListener(CONSENT_EVENT, check);
  }, [enabled]);

  useEffect(() => {
    if (on && !pushed.current) {
      pushed.current = true;
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {
        /* ad blockers or script not ready: ignore */
      }
    }
  }, [on]);

  if (!enabled) return null;
  return (
    <aside
      aria-label="Advertisement"
      className="my-8 h-[280px] overflow-hidden rounded-lg bg-slate-50 text-center"
    >
      <p className="py-1 text-[10px] uppercase tracking-wide text-slate-500">
        Advertisement
      </p>
      {on && (
        <ins
          className="adsbygoogle"
          style={{ display: "block", height: 250 }}
          data-ad-client={site.adsenseClient}
          data-ad-slot={site.adsenseSlot}
          data-ad-format="rectangle"
        />
      )}
    </aside>
  );
}
