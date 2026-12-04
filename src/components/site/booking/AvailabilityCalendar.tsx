"use client";

import { createContext, useContext } from "react";
import { DayPicker, type DayButtonProps } from "react-day-picker";
import { enUS, ms } from "react-day-picker/locale";
import { useLocale } from "@/src/i18n/LocaleProvider";
import { useMediaQuery } from "@/src/hooks/useMediaQuery";
import { addDays, toISODate } from "@/src/lib/dates";
import { rateFor, type RateRules } from "@/src/lib/pricing";

const BOOKING_WINDOW_DAYS = 400;

const RulesContext = createContext<RateRules | null>(null);

function PriceDayButton({ day, modifiers, children, ...props }: DayButtonProps) {
  const rules = useContext(RulesContext)!;
  const rate = rateFor(rules, day.date);
  const showPrice = !modifiers.disabled && !modifiers.outside;
  return (
    <button {...props}>
      <span className="flex flex-col items-center leading-none">
        <span className="num text-[15px]">{children}</span>
        {showPrice && (
          <span className={`day-price num mt-1 text-[11px] ${rate !== rules.baseRate ? "font-semibold text-accent-deep" : "text-ink-soft"}`}>
            {rate}
          </span>
        )}
      </span>
    </button>
  );
}

type AvailabilityCalendarProps = {
  rules: RateRules;
  from?: Date;
  to?: Date;
  today: Date;
  picking: "in" | "out";
  isDisabled: (day: Date) => boolean;
  isTaken: (day: Date) => boolean;
  onSelect: (day: Date) => void;
  onClear: () => void;
};

export function AvailabilityCalendar({ rules, from, to, today, picking, isDisabled, isTaken, onSelect, onClear }: AvailabilityCalendarProps) {
  const { t, locale } = useLocale();
  const wide = useMediaQuery("(min-width: 900px)");
  const sameDay = (a: Date, b?: Date) => !!b && toISODate(a) === toISODate(b);

  return (
    <div className="rounded-3xl border border-line bg-white p-4 sm:p-6">
      <div className="mb-4 flex min-h-8 items-center justify-between gap-4">
        <p className="text-sm text-ink-soft" aria-live="polite">
          {picking === "out" ? t.booking.pickOut : t.booking.pickHint}
        </p>
        {from && (
          <button onClick={onClear} className="text-sm font-semibold underline underline-offset-4 hover:text-accent-deep">
            {t.booking.clear}
          </button>
        )}
      </div>

      <RulesContext.Provider value={rules}>
        <DayPicker
          locale={locale === "bm" ? ms : enUS}
          weekStartsOn={1}
          numberOfMonths={wide ? 2 : 1}
          startMonth={today}
          endMonth={addDays(today, BOOKING_WINDOW_DAYS)}
          onDayClick={onSelect}
          disabled={isDisabled}
          modifiers={{
            booked: isTaken,
            selEdge: (day) => sameDay(day, from) || sameDay(day, to),
            selMid: (day) => !!from && !!to && day > from && day < to,
          }}
          modifiersClassNames={{ booked: "rdp-booked", selEdge: "sel-edge", selMid: "sel-mid" }}
          components={{ DayButton: PriceDayButton }}
        />
      </RulesContext.Provider>

      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-4 text-sm text-ink-soft">
        <span className="flex items-center gap-2">
          <span className="booked-swatch inline-block h-4 w-4 rounded border border-line" aria-hidden />
          {t.booking.taken}
        </span>
        <span className="flex items-center gap-2">
          <span className="num font-semibold text-accent-deep">RM</span>
          {t.booking.specialPrice}
        </span>
      </div>
    </div>
  );
}
