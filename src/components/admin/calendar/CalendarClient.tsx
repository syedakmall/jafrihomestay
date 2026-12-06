"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { blockRange, toggleBlockedDate } from "@/src/lib/admin/actions/calendar";
import { covers } from "@/src/lib/bookings";
import { shortDate, todayISO } from "@/src/lib/dates";
import type { RateRules } from "@/src/lib/pricing";
import { Field, Notice, PageHeader, Panel, btn, inputCls } from "../ui/primitives";
import { CalendarLegend, MonthGrid, type CalendarBooking, type ClosedDay } from "./MonthGrid";

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const firstOfMonth = (date: Date, offset = 0) => new Date(date.getFullYear(), date.getMonth() + offset, 1);

type CalendarClientProps = { propertyId: number; rules: RateRules; bookings: CalendarBooking[]; blocked: ClosedDay[] };

export function CalendarClient({ propertyId, rules, bookings, blocked }: CalendarClientProps) {
  const [month, setMonth] = useState(() => firstOfMonth(new Date()));
  const [selected, setSelected] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [range, setRange] = useState({ start: "", end: "", reason: "" });
  const [message, setMessage] = useState<string | null>(null);
  const [busy, start] = useTransition();

  const today = todayISO();
  const closed = useMemo(() => new Map(blocked.map((b) => [b.date, b])), [blocked]);
  const bookingOn = (date: string) => bookings.find((b) => covers(b, date));
  const selectedBooking = selected ? bookingOn(selected) : undefined;
  const selectedClosed = selected ? closed.get(selected) : undefined;

  const selectDay = (date: string) => {
    setSelected(date);
    setReason(closed.get(date)?.reason ?? "");
    setMessage(null);
  };

  const toggle = () => {
    if (!selected) return;
    start(async () => {
      const res = await toggleBlockedDate(propertyId, selected, reason);
      if (!res.ok) return setMessage("That date has a booking, so it can't be blocked.");
      setMessage(selectedClosed ? `${shortDate(selected)} is open again.` : `${shortDate(selected)} is now closed to guests.`);
      setSelected(null);
    });
  };

  const closeRange = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const res = await blockRange(propertyId, range.start, range.end, range.reason);
      if (!res.ok) return setMessage(res.error ?? "Couldn't block those dates.");
      setMessage(res.skipped ? `Blocked. ${res.skipped} night(s) skipped because they already have bookings.` : "Dates blocked.");
      setRange({ start: "", end: "", reason: "" });
    });
  };

  return (
    <div>
      <PageHeader title="Calendar" lead="Tap a free date to close it to guests (maintenance, family visiting). Tap a booking to see who it is." />

      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl">
          {MONTH_NAMES[month.getMonth()]} <span className="text-ink-soft">{month.getFullYear()}</span>
        </h2>
        <div className="flex gap-1.5">
          <button onClick={() => setMonth(firstOfMonth(month, -1))} className={btn.secondary} aria-label="Previous month">
            <ChevronLeft size={16} />
          </button>
          <button onClick={() => setMonth(firstOfMonth(new Date()))} className={btn.secondary}>
            Today
          </button>
          <button onClick={() => setMonth(firstOfMonth(month, 1))} className={btn.secondary} aria-label="Next month">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <MonthGrid month={month} today={today} selected={selected} rules={rules} bookingOn={bookingOn} closed={closed} onSelect={selectDay} />
      <CalendarLegend />
      <Notice message={message} className="mt-5" />

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title={selected ? shortDate(selected) : "Pick a date"}>
          {!selected && <p className="text-ink-soft">Tap any day in the calendar.</p>}
          {selected && selectedBooking && (
            <div>
              <p>
                <span className="font-semibold">{selectedBooking.guest}</span>{" "}
                <span className="text-ink-soft">
                  is booked {shortDate(selectedBooking.checkIn)} to {shortDate(selectedBooking.checkOut)}.
                </span>
              </p>
              <Link href={`/admin/bookings?open=${selectedBooking.id}`} className={`${btn.secondary} mt-4`}>
                Open booking
              </Link>
            </div>
          )}
          {selected && !selectedBooking && (
            <div className="space-y-3">
              {selectedClosed ? (
                <p className="text-ink-soft">Closed{selectedClosed.reason ? `: ${selectedClosed.reason}` : ""}.</p>
              ) : (
                <Field label="Reason (optional)" htmlFor="bl-reason">
                  <input id="bl-reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Maintenance, family staying" className={inputCls} />
                </Field>
              )}
              <button disabled={busy || selected < today} onClick={toggle} className={selectedClosed ? btn.primary : btn.secondary}>
                {selectedClosed ? "Open this date" : "Close this date"}
              </button>
            </div>
          )}
        </Panel>

        <Panel title="Close several dates">
          <form onSubmit={closeRange} className="grid gap-3 sm:grid-cols-2">
            <Field label="From" htmlFor="rg-start">
              <input id="rg-start" type="date" required min={today} value={range.start} onChange={(e) => setRange({ ...range, start: e.target.value })} className={inputCls} />
            </Field>
            <Field label="To" htmlFor="rg-end">
              <input id="rg-end" type="date" required min={range.start || today} value={range.end} onChange={(e) => setRange({ ...range, end: e.target.value })} className={inputCls} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Reason (optional)" htmlFor="rg-reason">
                <input id="rg-reason" value={range.reason} onChange={(e) => setRange({ ...range, reason: e.target.value })} className={inputCls} />
              </Field>
            </div>
            <div>
              <button type="submit" disabled={busy} className={btn.secondary}>Close dates</button>
            </div>
          </form>
        </Panel>
      </div>
    </div>
  );
}
