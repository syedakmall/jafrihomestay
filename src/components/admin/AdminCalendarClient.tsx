"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { toggleBlockedDate, blockRange } from "@/src/lib/admin/actions";
import { rateFor, iso, addDays, type RateRules } from "@/src/lib/pricing";
import { PageHeader, Panel, Field, btn, inputCls, niceDate } from "./ui";

type Bk = { id: number; guest: string; checkIn: string; checkOut: string; status: string };
type Bd = { date: string; reason: string };

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function AdminCalendarClient({
  propertyId,
  rules,
  bookings,
  blocked,
}: {
  propertyId: number;
  rules: RateRules;
  bookings: Bk[];
  blocked: Bd[];
}) {
  const now = new Date();
  const [month, setMonth] = useState(new Date(now.getFullYear(), now.getMonth(), 1));
  const [sel, setSel] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [range, setRange] = useState({ start: "", end: "", reason: "" });
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, start] = useTransition();

  const today = iso(now);
  const blockedMap = useMemo(() => new Map(blocked.map((b) => [b.date, b])), [blocked]);
  const bookingOn = (d: string) => bookings.find((b) => b.checkIn <= d && b.checkOut > d);

  const cells = useMemo(() => {
    const pad = (month.getDay() + 6) % 7;
    const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [
      ...Array.from({ length: pad }, () => null),
      ...Array.from({ length: days }, (_, i) => addDays(month, i)),
    ];
  }, [month]);

  const selBooking = sel ? bookingOn(sel) : undefined;
  const selBlocked = sel ? blockedMap.get(sel) : undefined;

  const toggle = () =>
    sel &&
    start(async () => {
      const res = await toggleBlockedDate(propertyId, sel, reason);
      if (res.ok) {
        setMsg(selBlocked ? `${niceDate(sel)} is open again.` : `${niceDate(sel)} is now closed to guests.`);
        setSel(null);
      } else setMsg("That date has a booking, so it can't be blocked.");
    });

  const doRange = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const res = await blockRange(propertyId, range.start, range.end, range.reason);
      if (!res.ok) return setMsg(res.error ?? "Couldn't block those dates.");
      setMsg(res.skipped ? `Blocked. ${res.skipped} night(s) skipped because they already have bookings.` : "Dates blocked.");
      setRange({ start: "", end: "", reason: "" });
    });
  };

  return (
    <div>
      <PageHeader title="Calendar" lead="Tap a free date to close it to guests (maintenance, family visiting). Tap a booking to see who it is." />

      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl">
          {MONTHS[month.getMonth()]} <span className="text-ink-soft">{month.getFullYear()}</span>
        </h2>
        <div className="flex gap-1.5">
          <button onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} className={btn.secondary} aria-label="Previous month">
            <ChevronLeft size={16} />
          </button>
          <button onClick={() => setMonth(new Date(now.getFullYear(), now.getMonth(), 1))} className={btn.secondary}>
            Today
          </button>
          <button onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} className={btn.secondary} aria-label="Next month">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-line bg-white">
        <div className="grid grid-cols-7 border-b border-line text-center text-sm text-ink-soft">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
            <div key={d} className="py-2.5">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {cells.map((date, i) => {
            if (!date) return <div key={`p${i}`} className="min-h-20 border-r border-b border-line bg-paper/60 sm:min-h-24" />;
            const d = iso(date);
            const bk = bookingOn(d);
            const bl = blockedMap.get(d);
            const past = d < today;
            const isStart = bk?.checkIn === d;
            const { rate } = rateFor(rules, date);
            return (
              <button
                key={d}
                onClick={() => {
                  setSel(d);
                  setReason(bl?.reason ?? "");
                  setMsg(null);
                }}
                className={`relative flex min-h-20 flex-col items-stretch border-r border-b border-line p-1.5 text-left transition-colors sm:min-h-24 sm:p-2 ${
                  sel === d ? "bg-tint-soft" : "hover:bg-paper"
                } ${past ? "opacity-45" : ""}`}
                aria-label={`${niceDate(d)}${bk ? `, booked by ${bk.guest}` : bl ? ", blocked" : ""}`}
              >
                <span className="flex items-center justify-between">
                  <span className={`num grid h-6 min-w-6 place-items-center rounded-full text-sm ${d === today ? "bg-ink font-semibold text-white" : ""}`}>
                    {date.getDate()}
                  </span>
                  {!bk && !bl && !past && <span className="num hidden text-xs text-ink-soft sm:inline">RM{rate}</span>}
                </span>
                {bk && (
                  <span
                    className={`mt-auto truncate rounded-lg px-1.5 py-1 text-xs font-semibold ${
                      bk.status === "pending" ? "bg-tint" : bk.status === "completed" ? "bg-well-deep" : "bg-go-deep text-white"
                    }`}
                  >
                    {isStart || date.getDate() === 1 || (i % 7 === 0) ? bk.guest.split(" ")[0] : " "}
                  </span>
                )}
                {bl && !bk && (
                  <span className="booked-swatch mt-auto truncate rounded-lg border border-line px-1.5 py-1 text-xs text-ink-soft">
                    {bl.reason || "Closed"}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-soft">
        <span className="flex items-center gap-2"><span className="h-3.5 w-3.5 rounded bg-go-deep" /> Confirmed</span>
        <span className="flex items-center gap-2"><span className="h-3.5 w-3.5 rounded bg-tint" /> Waiting</span>
        <span className="flex items-center gap-2"><span className="booked-swatch h-3.5 w-3.5 rounded border border-line" /> Closed</span>
      </div>

      {msg && <p role="status" className="mt-5 rounded-2xl bg-white px-4 py-3 text-sm">{msg}</p>}

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title={sel ? niceDate(sel) : "Pick a date"}>
          {!sel ? (
            <p className="text-ink-soft">Tap any day in the calendar.</p>
          ) : selBooking ? (
            <div>
              <p>
                <span className="font-semibold">{selBooking.guest}</span>{" "}
                <span className="text-ink-soft">
                  is booked {niceDate(selBooking.checkIn)} to {niceDate(selBooking.checkOut)}.
                </span>
              </p>
              <Link href={`/admin/bookings?open=${selBooking.id}`} className={`${btn.secondary} mt-4`}>
                Open booking
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {!selBlocked && (
                <Field label="Reason (optional)" htmlFor="bl-reason">
                  <input id="bl-reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Maintenance, family staying" className={inputCls} />
                </Field>
              )}
              {selBlocked && <p className="text-ink-soft">Closed{selBlocked.reason ? `: ${selBlocked.reason}` : ""}.</p>}
              <button disabled={busy || sel < today} onClick={toggle} className={selBlocked ? btn.primary : btn.secondary}>
                {selBlocked ? "Open this date" : "Close this date"}
              </button>
            </div>
          )}
        </Panel>

        <Panel title="Close several dates">
          <form onSubmit={doRange} className="grid gap-3 sm:grid-cols-2">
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
