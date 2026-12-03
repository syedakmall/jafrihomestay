"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { MessageCircle } from "lucide-react";
import type { Booking } from "@/src/lib/db/schema";
import { setBookingStatus } from "@/src/lib/admin/actions";
import { waLink } from "@/src/lib/wa";
import { PageHeader, Panel, btn, niceDate, nightsOf } from "./ui";

type Stats = { nights: number; occupancy: number; revenue: number; pending: number };

export function DashboardClient({
  username,
  today,
  stats,
  months,
  pending,
  arriving,
  leaving,
  staying,
  upcoming,
}: {
  username: string;
  today: string;
  stats: Stats;
  months: { label: string; revenue: number; occupancy: number }[];
  pending: Booking[];
  arriving: Booking[];
  leaving: Booking[];
  staying: Booking[];
  upcoming: Booking[];
}) {
  const [busy, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const max = Math.max(1, ...months.map((m) => m.revenue));

  const act = (id: number, status: string) =>
    start(async () => {
      const res = await setBookingStatus(id, status);
      setError(res.ok ? null : "Can't confirm: those dates overlap another confirmed booking.");
    });

  const houseLine =
    arriving.length + leaving.length + staying.length === 0
      ? "The house is empty today."
      : [
          staying.length > 0 && `${staying.map((b) => b.guestName).join(", ")} staying`,
          arriving.length > 0 && `${arriving.map((b) => b.guestName).join(", ")} arriving at 2pm`,
          leaving.length > 0 && `${leaving.map((b) => b.guestName).join(", ")} leaving by noon`,
        ]
          .filter(Boolean)
          .join(". ") + ".";

  return (
    <div>
      <PageHeader title={`Hi ${username}`} lead={`${niceDate(today)}. ${houseLine}`} />

      {error && (
        <p role="alert" className="mb-6 rounded-2xl bg-white px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Panel
          title={pending.length > 0 ? `Waiting for your reply (${pending.length})` : "Waiting for your reply"}
          action={
            <Link href="/admin/bookings" className="text-sm font-semibold underline underline-offset-4">
              All bookings
            </Link>
          }
        >
          {pending.length === 0 ? (
            <p className="rounded-2xl bg-paper px-4 py-6 text-center text-ink-soft">
              Nothing waiting. New requests from the website show up here.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {pending.map((b) => (
                <li key={b.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4 first:pt-0 last:pb-0">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{b.guestName}</p>
                    <p className="num text-sm text-ink-soft">
                      {niceDate(b.checkIn)} to {niceDate(b.checkOut)}, {nightsOf(b.checkIn, b.checkOut)} nights, {b.guests} guests, RM{b.total}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <a href={waLink(b.phone, `Salam ${b.guestName}! Tentang tempahan ${b.ref}...`)} target="_blank" rel="noopener noreferrer" className={btn.ghost} aria-label={`WhatsApp ${b.guestName}`}>
                      <MessageCircle size={16} aria-hidden />
                    </a>
                    <button disabled={busy} onClick={() => act(b.id, "cancelled")} className={btn.secondary}>
                      Decline
                    </button>
                    <button disabled={busy} onClick={() => act(b.id, "confirmed")} className={btn.primary}>
                      Confirm
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Coming up">
          {upcoming.length === 0 ? (
            <p className="text-ink-soft">No confirmed stays ahead yet.</p>
          ) : (
            <ul className="space-y-4">
              {upcoming.map((b) => (
                <li key={b.id} className="flex items-center gap-4">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-tint-soft text-center leading-none">
                    <span className="num font-display text-lg">{Number(b.checkIn.slice(8))}</span>
                    <span className="-mt-2 text-[11px] text-ink-soft">{niceDate(b.checkIn, false).split(" ")[1]}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{b.guestName}</p>
                    <p className="num text-sm text-ink-soft">
                      {nightsOf(b.checkIn, b.checkOut)} nights, {b.guests} guests
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <div className="mt-6">
        <Panel title="This month">
          <dl className="grid grid-cols-3 gap-4 border-b border-line pb-6">
            <div>
              <dt className="text-sm text-ink-soft">Earned</dt>
              <dd className="num font-display text-3xl sm:text-4xl">RM{stats.revenue.toLocaleString()}</dd>
            </div>
            <div>
              <dt className="text-sm text-ink-soft">Nights booked</dt>
              <dd className="num font-display text-3xl sm:text-4xl">{stats.nights}</dd>
            </div>
            <div>
              <dt className="text-sm text-ink-soft">Occupancy</dt>
              <dd className="num font-display text-3xl sm:text-4xl">{stats.occupancy}%</dd>
            </div>
          </dl>
          <div className="pt-6">
            <p className="text-sm text-ink-soft">Earnings, last 6 months</p>
            <div className="mt-4 flex h-40 items-end gap-3 sm:gap-6" role="list">
              {months.map((m, i) => (
                <div key={m.label} role="listitem" className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <span className="num text-xs text-ink-soft">{m.revenue > 0 ? `RM${m.revenue}` : ""}</span>
                  <div
                    className={`w-full max-w-14 rounded-t-xl ${i === months.length - 1 ? "bg-accent" : "bg-tint"}`}
                    style={{ height: `${Math.max(3, (m.revenue / max) * 100)}%` }}
                    aria-label={`${m.label}: RM${m.revenue}`}
                  />
                  <span className="text-sm">{m.label}</span>
                </div>
              ))}
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}
