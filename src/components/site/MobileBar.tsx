"use client";

import Link from "next/link";
import { useLocale } from "@/src/i18n/LocaleContext";

/** Phone-only bar so the booking page is always one tap away. */
export function MobileBar({ baseRate, bookHref }: { baseRate: number; bookHref: string }) {
  const { t } = useLocale();

  return (
    <div className="fixed inset-x-3 bottom-3 z-40 flex items-center justify-between gap-4 rounded-full border border-ink bg-white py-2 pr-2 pl-5 md:hidden">
      <span>
        <span className="num font-display text-lg">RM{baseRate}</span>{" "}
        <span className="text-sm text-ink-soft">{t.hero.perNight}</span>
      </span>
      <Link href={bookHref} className="inline-flex h-11 items-center rounded-full bg-accent px-5 font-semibold text-ink">
        {t.nav.checkDates}
      </Link>
    </div>
  );
}
