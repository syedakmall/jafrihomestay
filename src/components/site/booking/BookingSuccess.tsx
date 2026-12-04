"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { useLocale } from "@/src/i18n/LocaleProvider";

export function BookingSuccess({ reference, waUrl, homeHref, onAnother }: { reference: string; waUrl: string; homeHref: string; onAnother: () => void }) {
  const { t } = useLocale();

  return (
    <div className="py-4 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-go">
        <Check size={26} strokeWidth={2.5} aria-hidden />
      </span>
      <h3 className="mt-5 font-display text-2xl">{t.booking.success}</h3>
      <p className="mt-2 text-ink-soft">{t.booking.successBody}</p>
      <p className="num mt-3 font-display text-3xl tracking-wide">{reference}</p>
      <a href={waUrl} target="_blank" rel="noopener noreferrer" className="mt-6 flex h-12 items-center justify-center rounded-full bg-ink font-semibold text-white">
        {t.booking.openWa}
      </a>
      <div className="mt-4 flex justify-center gap-5 text-sm font-semibold">
        <button onClick={onAnother} className="underline underline-offset-4">{t.booking.another}</button>
        <Link href={homeHref} className="underline underline-offset-4">{t.booking.back}</Link>
      </div>
    </div>
  );
}
