"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLocale } from "@/src/i18n/LocaleProvider";
import type { Locale } from "@/src/i18n/messages";

const LOCALES: { value: Locale; label: string }[] = [
  { value: "bm", label: "Bm" },
  { value: "en", label: "En" },
];

function useScrolled(threshold = 8) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);
  return scrolled;
}

export function Nav({ brand, homeHref, bookHref, onBookPage = false }: { brand: string; homeHref: string; bookHref?: string; onBookPage?: boolean }) {
  const { t, locale, setLocale } = useLocale();
  const scrolled = useScrolled();

  return (
    <header
      className={`sticky top-0 z-50 border-b bg-paper/90 backdrop-blur-md transition-[border-color] duration-200 ${
        scrolled ? "border-line" : "border-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5 sm:px-8">
        <Link href={homeHref} className="truncate font-display text-xl text-ink">
          {brand}
        </Link>

        {bookHref && (
          <nav className="ml-auto hidden items-center gap-7 text-sm md:flex" aria-label={t.nav.main}>
            <a href={`${homeHref}#location`} className="text-ink-soft transition-colors hover:text-ink">{t.nav.location}</a>
            <a href={`${homeHref}#info`} className="text-ink-soft transition-colors hover:text-ink">{t.nav.faq}</a>
            <Link href="/" className="text-ink-soft transition-colors hover:text-ink">{t.nav.allStays}</Link>
          </nav>
        )}

        <div className="ml-auto flex rounded-full border border-line p-0.5 text-sm md:ml-0" role="group" aria-label={t.nav.language}>
          {LOCALES.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setLocale(value)}
              aria-pressed={locale === value}
              className={`h-8 rounded-full px-3 transition-colors ${locale === value ? "bg-ink text-white" : "text-ink-soft hover:text-ink"}`}
            >
              {label}
            </button>
          ))}
        </div>

        {bookHref && !onBookPage && (
          <Link
            href={bookHref}
            className="hidden h-10 items-center rounded-full border border-ink px-4 text-sm font-semibold transition-colors hover:bg-ink hover:text-white md:inline-flex"
          >
            {t.nav.checkDates}
          </Link>
        )}
      </div>
    </header>
  );
}
