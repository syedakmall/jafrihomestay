"use client";

import { useMemo, useState } from "react";
import { NotebookText, Plus, Search } from "lucide-react";
import type { Booking } from "@/src/lib/db/schema";
import type { RateRules } from "@/src/lib/pricing";
import { isStalePending } from "@/src/lib/bookings";
import { nightsBetween, shortDate, todayISO } from "@/src/lib/dates";
import { PageHeader, StatusPill, btn, inputCls } from "../ui/primitives";
import { BookingDrawer } from "./BookingDrawer";
import { NewBookingDialog } from "./NewBookingDialog";
import { TABS, emptyMessage, filterBookings, inTab, type Tab } from "./tabs";

type BookingsClientProps = {
  propertyId: number;
  rules: RateRules;
  bookings: Booking[];
  openId: number | null;
  startNew: boolean;
};

function BookingRow({ booking, onOpen }: { booking: Booking; onOpen: () => void }) {
  return (
    <button
      onClick={onOpen}
      className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-5 py-4 text-left transition-colors hover:bg-paper sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1.3fr)_5rem_6rem_6.5rem]"
    >
      <span className="min-w-0">
        <span className="block truncate font-semibold">{booking.guestName}</span>
        <span className="num block text-sm text-ink-soft">{booking.ref}</span>
      </span>
      <span className="num order-3 col-span-2 text-sm sm:order-none sm:col-span-1 sm:text-base">
        {shortDate(booking.checkIn)} to {shortDate(booking.checkOut, false)}
        <span className="block text-sm text-ink-soft">{nightsBetween(booking.checkIn, booking.checkOut)} nights</span>
      </span>
      <span className="num hidden text-ink-soft sm:block">{booking.guests} pax</span>
      <span className="num hidden sm:block">RM{booking.total}</span>
      <span className="justify-self-end">
        <StatusPill status={booking.status} />
        {isStalePending(booking) && <span className="mt-1 block text-right text-xs font-semibold text-accent-deep">Expired</span>}
      </span>
    </button>
  );
}

export function BookingsClient({ propertyId, rules, bookings, openId, startNew }: BookingsClientProps) {
  const [tab, setTab] = useState<Tab>("upcoming");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(openId);
  const [creating, setCreating] = useState(startNew);
  const today = todayISO();

  const list = useMemo(() => filterBookings(bookings, tab, query, today), [bookings, tab, query, today]);
  const selected = bookings.find((b) => b.id === selectedId) ?? null;

  return (
    <div>
      <PageHeader
        title="Bookings"
        lead="Website requests land here as Waiting. Add WhatsApp or phone bookings yourself so the calendar stays right."
        action={
          <div className="flex gap-2">
            <a href={`/admin/ledger?year=${new Date().getFullYear()}`} className={btn.secondary}>
              <NotebookText size={16} aria-hidden /> Ledger book
            </a>
            <button onClick={() => setCreating(true)} className={btn.primary}>
              <Plus size={16} aria-hidden /> Add booking
            </button>
          </div>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 overflow-x-auto rounded-full border border-line bg-white p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist">
          {TABS.map(({ key, label }) => (
            <button
              key={key}
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm transition-colors sm:h-8 ${
                tab === key ? "bg-ink font-semibold text-white" : "text-ink-soft hover:text-ink"
              }`}
            >
              {label}
              <span className={`num text-xs ${tab === key ? "text-well" : "text-ink-soft"}`}>{bookings.filter((b) => inTab(b, key, today)).length}</span>
            </button>
          ))}
        </div>
        <label className="relative sm:w-64">
          <span className="sr-only">Search bookings</span>
          <Search size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-soft" aria-hidden />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name, phone or ref" className={`${inputCls} rounded-full pl-10`} />
        </label>
      </div>

      <div className="mt-6 overflow-hidden rounded-3xl border border-line bg-white">
        {list.length === 0 ? (
          <p className="px-6 py-14 text-center text-ink-soft">{emptyMessage(tab, query)}</p>
        ) : (
          <ul className="divide-y divide-line">
            {list.map((booking) => (
              <li key={booking.id}>
                <BookingRow booking={booking} onOpen={() => setSelectedId(booking.id)} />
              </li>
            ))}
          </ul>
        )}
      </div>

      {selected && <BookingDrawer key={selected.id} booking={selected} onClose={() => setSelectedId(null)} />}
      {creating && <NewBookingDialog propertyId={propertyId} rules={rules} onClose={() => setCreating(false)} />}
    </div>
  );
}
