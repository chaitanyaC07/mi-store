import Link from "next/link";
import { t } from "@/lib/i18n";

export function Header() {
  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-bold">
          {t.brand.name}{" "}
          <span className="font-normal text-gray-600">{t.brand.tagline}</span>
        </Link>
        <nav aria-label={t.nav.menu}>
          <Link href="/" className="px-2 py-2 text-sm underline-offset-4 hover:underline">
            {t.nav.home}
          </Link>
        </nav>
      </div>
    </header>
  );
}
