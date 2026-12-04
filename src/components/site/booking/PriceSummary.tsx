"use client";

import { format } from "date-fns";
import { enUS, ms } from "react-day-picker/locale";
import { useLocale } from "@/src/i18n/LocaleProvider";
import { parseISODate } from "@/src/lib/dates";
import type { Quote } from "@/src/lib/pricing";

export function PriceSummary({ price, baseRate, deposit }: { price: Quote | null; baseRate: number; deposit: number }) {
  const { t, locale } = useLocale();
  const nights = price?.nights.length ?? 0;
  const uniform = price && price.nights.every((n) => n.rate === price.nights[0].rate);
  const dayLabel = (date: string) => format(parseISODate(date), "EEE d MMM", { locale: locale === "bm" ? ms : enUS });

  return (
    <dl className="num mt-5 space-y-2">
      {!price && (
        <div className="flex justify-between">
          <dt className="text-ink-soft">{t.booking.noDates}</dt>
          <dd className="text-ink-soft">RM{baseRate} / {t.booking.night}</dd>
        </div>
      )}
      {price && uniform && (
        <div className="flex justify-between">
          <dt className="text-ink-soft">
            RM{price.nights[0].rate} × {nights} {nights === 1 ? t.booking.night : t.booking.nights}
          </dt>
          <dd>RM{price.total}</dd>
        </div>
      )}
      {price &&
        !uniform &&
        price.nights.map((night) => (
          <div key={night.date} className="flex justify-between text-sm">
            <dt className="text-ink-soft">{dayLabel(night.date)}</dt>
            <dd>RM{night.rate}</dd>
          </div>
        ))}
      <div className="flex justify-between">
        <dt className="text-ink-soft">{t.booking.deposit}</dt>
        <dd>RM{deposit}</dd>
      </div>
      <div className="flex items-baseline justify-between border-t border-line pt-3">
        <dt className="font-semibold">{t.booking.total}</dt>
        <dd className="font-display text-3xl">RM{price ? price.total + deposit : 0}</dd>
      </div>
    </dl>
  );
}
