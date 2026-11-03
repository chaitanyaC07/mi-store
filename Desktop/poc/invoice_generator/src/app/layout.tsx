import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { ConsentManager } from "@/components/ConsentManager";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { site } from "@/config/site";
import { t } from "@/lib/i18n";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} ${site.tagline}`, template: `%s | ${site.name}` },
  description: t.home.intro,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#4f46e5",
};

// Third-party origins are allowed ONLY when the matching ID is configured, and those scripts
// are injected only after consent. 'unsafe-inline' for scripts is needed because the static
// export inlines Next's bootstrap scripts. Production only: dev needs eval.
// The same policy must be mirrored in public/_headers.
const ads = Boolean(site.adsenseClient);
const stats = Boolean(site.plausibleDomain);
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${ads ? " https://pagead2.googlesyndication.com https://*.googlesyndication.com https://*.google.com https://*.doubleclick.net https://*.adtrafficquality.google" : ""}${stats ? " https://plausible.io" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob:${ads ? " https:" : ""}`,
  "font-src 'self'",
  `connect-src 'self'${ads ? " https://*.google.com https://*.doubleclick.net https://*.googlesyndication.com https://*.adtrafficquality.google" : ""}${stats ? " https://plausible.io" : ""}`,
  `frame-src 'self'${ads ? " https://*.googlesyndication.com https://*.doubleclick.net https://*.google.com" : ""}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <head>
        {process.env.NODE_ENV === "production" && (
          <meta httpEquiv="Content-Security-Policy" content={CSP} />
        )}
      </head>
      <body className="flex min-h-full flex-col bg-white text-slate-900">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-white focus:p-2"
        >
          {t.nav.skip}
        </a>
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <ConsentManager />
      </body>
    </html>
  );
}
