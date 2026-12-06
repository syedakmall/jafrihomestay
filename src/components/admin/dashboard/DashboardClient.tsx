"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { MessageCircle } from "lucide-react";
import type { Booking } from "@/src/lib/db/schema";
import type { MonthStats } from "@/src/lib/admin/stats";
import { setBookingStatus } from "@/src/lib/admin/actions/bookings";
import { nightsBetween, shortDate } from "@/src/lib/dates";
import { waLink } from "@/src/lib/wa";
import { Notice, PageHeader, Panel, btn } from "../ui/primitives";
import { EarningsChart, type MonthEarnings } from "./EarningsChart";

type TodayBookings = { arriving: Booking[]; leaving: Booking[]; staying: Booking[] };

type DashboardProps = {
  username: string;
  today: string;
  stats: MonthStats;
  months: MonthEarnings[];
  pending: Booking[];
  upcoming: Booking[];
  house: TodayBookings;
};

function houseSummary({ arriving, leaving, staying }: TodayBookings): string {
  const names = (list: Booking[]) => list.map((b) => b.guestName).join(", ");
  const parts = [
    staying.length > 0 && `${names(staying)} staying`,
    arriving.length > 0 && `${names(arriving)} arriving at 2pm`,
    leaving.length > 0 && `${names(leaving)} leaving by noon`,
  ].filter(Boolean);
  return parts.length === 0 ? "The house is empty today." : `${parts.join(". ")}.`;
}

function PendingList({ pending }: { pending: Booking[] }) {
  const [busy, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const decide = (id: number, status: "confirmed" | "cancelled") =>
    start(async () => {
      const res = await setBookingStatus(id, status);
      setError(res.ok ? null : "Can't confirm: those dates overlap another confirmed booking.");
    });

  if (pending.length === 0) {
    return <p className="rounded-2xl bg-paper px-4 py-6 text-center text-ink-soft">Nothing waiting. New requests from the website show up here.</p>;
  }

  return (
    <>
      <Notice message={error && { kind: "err", text: error }} className="mb-4" />
      <ul className="divide-y divide-line">
        {pending.map((b) => (
          <li key={b.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4 first:pt-0 last:pb-0">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{b.guestName}</p>
              <p className="num text-sm text-ink-soft">
                {shortDate(b.checkIn)} to {shortDate(b.checkOut)}, {nightsBetween(b.checkIn, b.checkOut)} nights, {b.guests} guests, RM{b.total}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <a href={waLink(b.phone, `Salam ${b.guestName}! Tentang tempahan ${b.ref}...`)} target="_blank" rel="noopener noreferrer" className={btn.ghost} aria-label={`WhatsApp ${b.guestName}`}>
                <MessageCircle size={16} aria-hidden />
              </a>
              <button disabled={busy} onClick={() => decide(b.id, "cancelled")} className={btn.secondary}>
                Decline
              </button>
              <button disabled={busy} onClick={() => decide(b.id, "confirmed")} className={btn.primary}>
                Confirm
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function UpcomingList({ upcoming }: { upcoming: Booking[] }) {
  if (upcoming.length === 0) return <p className="text-ink-soft">No confirmed stays ahead yet.</p>;
  return (
    <ul className="space-y-4">
      {upcoming.map((b) => (
        <li key={b.id} className="flex items-center gap-4">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-tint-soft text-center leading-none">
            <span className="num font-display text-lg">{Number(b.checkIn.slice(8))}</span>
            <span className="-mt-2 text-[11px] text-ink-soft">{shortDate(b.checkIn, false).split(" ")[1]}</span>
          </div>
          <div className="min-w-0">
            <p className="truncate font-semibold">{b.guestName}</p>
            <p className="num text-sm text-ink-soft">
              {nightsBetween(b.checkIn, b.checkOut)} nights, {b.guests} guests
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

function MonthFigures({ stats }: { stats: MonthStats }) {
  const figures = [
    { label: "Earned", value: `RM${stats.revenue.toLocaleString()}` },
    { label: "Nights booked", value: String(stats.nights) },
    { label: "Occupancy", value: `${stats.occupancy}%` },
  ];
  return (
    <dl className="grid grid-cols-3 gap-4 border-b border-line pb-6">
      {figures.map((figure) => (
        <div key={figure.label}>
          <dt className="text-sm text-ink-soft">{figure.label}</dt>
          <dd className="num font-display text-3xl sm:text-4xl">{figure.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function DashboardClient({ username, today, stats, months, pending, upcoming, house }: DashboardProps) {
  return (
    <div>
      <PageHeader title={`Hi ${username}`} lead={`${shortDate(today)}. ${houseSummary(house)}`} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Panel
          title={pending.length > 0 ? `Waiting for your reply (${pending.length})` : "Waiting for your reply"}
          action={
            <Link href="/admin/bookings" className="text-sm font-semibold underline underline-offset-4">
              All bookings
            </Link>
          }
        >
          <PendingList pending={pending} />
        </Panel>

        <Panel title="Coming up">
          <UpcomingList upcoming={upcoming} />
        </Panel>
      </div>

      <div className="mt-6">
        <Panel title="This month">
          <MonthFigures stats={stats} />
          <EarningsChart months={months} />
        </Panel>
      </div>
    </div>
  );
}
