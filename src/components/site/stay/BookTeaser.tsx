"use client";

import Link from "next/link";
import { useLocale } from "@/src/i18n/LocaleProvider";
import { useIsClient } from "@/src/hooks/useIsClient";
import { addDays, startOfToday, toISODate } from "@/src/lib/dates";
import { rateFor, type RateRules } from "@/src/lib/pricing";
import { Container, primaryButton } from "../shared/ui";

const DAYS_SHOWN = 14;

const WEEKDAYS = {
  bm: ["Ahd", "Isn", "Sel", "Rab", "Kha", "Jum", "Sab"],
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
};

function nextDays(): Date[] {
  const today = startOfToday();
  return Array.from({ length: DAYS_SHOWN }, (_, i) => addDays(today, i));
}

export function BookTeaser({ bookHref, rules, unavailableDates }: { bookHref: string; rules: RateRules; unavailableDates: string[] }) {
  const { t, locale } = useLocale();
  const days = useIsClient() ? nextDays() : [];
  const taken = new Set(unavailableDates);

  return (
    <section className="py-20 md:py-28">
      <Container>
        <div className="rounded-[2rem] bg-ink px-6 py-10 text-well sm:px-10 md:py-14">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 className="font-display text-4xl tracking-[-0.02em] text-white sm:text-5xl">{t.teaser.title}</h2>
              <p className="mt-4 max-w-lg text-lg text-well/80">{t.teaser.lead}</p>
            </div>
            <Link href={bookHref} className={`${primaryButton} h-12 px-6`}>
              {t.teaser.cta}
            </Link>
          </div>

          <ul className="mt-10 flex min-h-[5.5rem] gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">
            {days.map((day) => {
              const key = toISODate(day);
              const isTaken = taken.has(key);
              const label = (
                <>
                  <span className="text-xs text-well/70">{WEEKDAYS[locale][day.getDay()]}</span>
                  <span className="num font-display text-2xl">{day.getDate()}</span>
                  <span className="num text-xs">{isTaken ? t.teaser.taken : `RM${rateFor(rules, day)}`}</span>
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
      </Container>
    </section>
  );
}
