"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLocale } from "@/src/i18n/LocaleContext";
import { addDays, iso, rateFor, type RateRules } from "@/src/lib/pricing";

const DAYS = { bm: ["Ahd", "Isn", "Sel", "Rab", "Kha", "Jum", "Sab"], en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] };

/** Next two weeks at a glance; tapping a free night opens the booking page with it as check-in. */
export function BookTeaser({ bookHref, rules, unavailableDates }: { bookHref: string; rules: RateRules; unavailableDates: string[] }) {
  const { t, locale } = useLocale();
  // dates depend on the visitor's clock, so build them after mount
  const [days, setDays] = useState<Date[]>([]);
  useEffect(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDays(Array.from({ length: 14 }, (_, i) => addDays(today, i)));
  }, []);
  const taken = new Set(unavailableDates);

  return (
    <section className="py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="rounded-[2rem] bg-ink px-6 py-10 text-well sm:px-10 md:py-14">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 className="font-display text-4xl tracking-[-0.02em] text-white sm:text-5xl">{t.teaser.title}</h2>
              <p className="mt-4 max-w-lg text-lg text-well/80">{t.teaser.lead}</p>
            </div>
            <Link
              href={bookHref}
              className="inline-flex h-12 items-center rounded-full bg-accent px-6 font-semibold text-ink transition-transform duration-200 ease-out hover:-translate-y-0.5"
            >
              {t.teaser.cta}
            </Link>
          </div>

          <ul className="mt-10 flex min-h-[5.5rem] gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">
            {days.map((d) => {
              const key = iso(d);
              const isTaken = taken.has(key);
              const label = (
                <>
                  <span className="text-xs text-well/70">{DAYS[locale][d.getDay()]}</span>
                  <span className="num font-display text-2xl">{d.getDate()}</span>
                  <span className="num text-xs">{isTaken ? t.teaser.taken : `RM${rateFor(rules, d).rate}`}</span>
                </>
              );
              return (
                <li key={key} className="shrink-0">
                  {isTaken ? (
                    <span className="booked-swatch flex w-16 flex-col items-center gap-0.5 rounded-2xl border border-well/15 py-3 text-well/50">
                      {label}
                    </span>
                  ) : (
                    <Link
                      href={`${bookHref}?in=${key}`}
                      className="flex w-16 flex-col items-center gap-0.5 rounded-2xl border border-well/20 py-3 transition-colors hover:border-tint hover:bg-tint hover:text-ink"
                    >
                      {label}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
