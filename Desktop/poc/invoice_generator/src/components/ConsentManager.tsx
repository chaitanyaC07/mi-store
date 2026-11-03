"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { loadConsent, saveConsent, type ConsentChoice } from "@/lib/storage";
import { site } from "@/config/site";
import { t } from "@/lib/i18n";
import { Button } from "@/components/ui";

export const CONSENT_EVENT = "vy-consent";

function injectScripts() {
  if (site.plausibleDomain && !document.getElementById("plausible-js")) {
    const s = document.createElement("script");
    s.id = "plausible-js";
    s.defer = true;
    s.src = "https://plausible.io/js/script.js";
    s.setAttribute("data-domain", site.plausibleDomain);
    document.head.appendChild(s);
    // Queue events fired before the script finishes loading.
    window.plausible =
      window.plausible ||
      ((...a: unknown[]) => {
        ((window.plausible as unknown as { q?: unknown[] }).q ??= []).push(a);
      });
  }
  if (site.adsenseClient && !document.getElementById("adsense-js")) {
    const s = document.createElement("script");
    s.id = "adsense-js";
    s.async = true;
    s.crossOrigin = "anonymous";
    s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(site.adsenseClient)}`;
    document.head.appendChild(s);
  }
}

/** Blocks ad and analytics scripts until the visitor chooses. Nothing loads before consent. */
export function ConsentManager() {
  const [choice, setChoice] = useState<ConsentChoice>("denied"); // hidden until we have read storage
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const c = loadConsent();
    /* eslint-disable react-hooks/set-state-in-effect */
    setChoice(c);
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
    if (c === "granted") injectScripts();
  }, []);

  const decide = (v: "granted" | "denied") => {
    saveConsent(v);
    setChoice(v);
    if (v === "granted") injectScripts();
    window.dispatchEvent(new Event(CONSENT_EVENT));
  };

  if (!ready || choice !== null) return null;
  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      data-testid="consent-banner"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-300 bg-white p-4 shadow-lg"
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-3 sm:flex-row sm:items-center">
        <p className="flex-1 text-sm text-slate-800">
          {t.consent.text}{" "}
          <Link href="/privacy/" className="font-medium text-indigo-700 underline">
            {t.consent.more}
          </Link>
        </p>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            onClick={() => decide("denied")}
            data-testid="consent-reject"
          >
            {t.consent.reject}
          </Button>
          <Button onClick={() => decide("granted")} data-testid="consent-accept">
            {t.consent.accept}
          </Button>
        </div>
      </div>
    </div>
  );
}
