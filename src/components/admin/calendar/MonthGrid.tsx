"use client";

import { useMemo } from "react";
import { addDays, shortDate, toISODate } from "@/src/lib/dates";
import { rateFor, type RateRules } from "@/src/lib/pricing";

export type CalendarBooking = { id: number; guest: string; checkIn: string; checkOut: string; status: string };
export type ClosedDay = { date: string; reason: string };

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const BOOKING_CHIP: Record<string, string> = {
  pending: "bg-tint",
  completed: "bg-well-deep",
  confirmed: "bg-go-deep text-white",
};

function monthCells(month: Date): (Date | null)[] {
  const leading = (month.getDay() + 6) % 7;
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  return [...Array.from({ length: leading }, () => null), ...Array.from({ length: days }, (_, i) => addDays(month, i))];
}

type MonthGridProps = {
  month: Date;
  today: string;
  selected: string | null;
  rules: RateRules;
  bookingOn: (date: string) => CalendarBooking | undefined;
  closed: Map<string, ClosedDay>;
  onSelect: (date: string) => void;
};

export function MonthGrid({ month, today, selected, rules, bookingOn, closed, onSelect }: MonthGridProps) {
  const cells = useMemo(() => monthCells(month), [month]);

  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-white">
      <div className="grid grid-cols-7 border-b border-line text-center text-sm text-ink-soft">
        {WEEKDAYS.map((day) => (
          <div key={day} className="py-2.5">{day}</div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {cells.map((date, i) => {
          if (!date) return <div key={`pad-${i}`} className="min-h-20 border-r border-b border-line bg-paper/60 sm:min-h-24" />;
          const key = toISODate(date);
          const booking = bookingOn(key);
          const closedDay = closed.get(key);
          const past = key < today;
          const showGuest = booking && (booking.checkIn === key || date.getDate() === 1 || i % 7 === 0);
          return (
            <button
              key={key}
              onClick={() => onSelect(key)}
              className={`relative flex min-h-20 flex-col items-stretch border-r border-b border-line p-1.5 text-left transition-colors sm:min-h-24 sm:p-2 ${
                selected === key ? "bg-tint-soft" : "hover:bg-paper"
              } ${past ? "opacity-45" : ""}`}
              aria-label={`${shortDate(key)}${booking ? `, booked by ${booking.guest}` : closedDay ? ", blocked" : ""}`}
            >
              <span className="flex items-center justify-between">
                <span className={`num grid h-6 min-w-6 place-items-center rounded-full text-sm ${key === today ? "bg-ink font-semibold text-white" : ""}`}>
                  {date.getDate()}
                </span>
                {!booking && !closedDay && !past && <span className="num hidden text-xs text-ink-soft sm:inline">RM{rateFor(rules, date)}</span>}
              </span>
              {booking && (
                <span className={`mt-auto truncate rounded-lg px-1.5 py-1 text-xs font-semibold ${BOOKING_CHIP[booking.status] ?? BOOKING_CHIP.confirmed}`}>
                  {showGuest ? booking.guest.split(" ")[0] : " "}
                </span>
              )}
              {closedDay && !booking && (
                <span className="booked-swatch mt-auto truncate rounded-lg border border-line px-1.5 py-1 text-xs text-ink-soft">{closedDay.reason || "Closed"}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function CalendarLegend() {
  return (
    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-soft">
      <span className="flex items-center gap-2"><span className="h-3.5 w-3.5 rounded bg-go-deep" /> Confirmed</span>
      <span className="flex items-center gap-2"><span className="h-3.5 w-3.5 rounded bg-tint" /> Waiting</span>
      <span className="flex items-center gap-2"><span className="booked-swatch h-3.5 w-3.5 rounded border border-line" /> Closed</span>
    </div>
  );
}
