import type { Booking } from "@/src/lib/db/schema";
import { nightsBetween } from "@/src/lib/dates";

export type MonthStats = { nights: number; occupancy: number; revenue: number; pending: number };

function monthRange(year: number, month: number) {
  const days = new Date(year, month, 0).getDate();
  const mm = String(month).padStart(2, "0");
  return { start: `${year}-${mm}-01`, end: `${year}-${mm}-${String(days).padStart(2, "0")}`, days };
}

function nightsInside(booking: Booking, start: string, end: string): number {
  const from = booking.checkIn > start ? booking.checkIn : start;
  const dayAfterEnd = new Date(Date.parse(end) + 86_400_000).toISOString().slice(0, 10);
  const to = booking.checkOut < dayAfterEnd ? booking.checkOut : dayAfterEnd;
  return Math.max(0, nightsBetween(from, to));
}

export function monthlyStats(all: Booking[], year: number, month: number): MonthStats {
  const { start, end, days } = monthRange(year, month);
  const inMonth = all.filter(
    (b) => (b.checkIn >= start && b.checkIn <= end) || (b.checkIn <= end && b.checkOut >= start)
  );
  const earning = inMonth.filter((b) => b.status === "confirmed" || b.status === "completed");
  const nights = earning.reduce((sum, b) => sum + nightsInside(b, start, end), 0);
  const revenue = earning.reduce(
    (sum, b) => sum + Math.round((b.total * nightsInside(b, start, end)) / Math.max(1, nightsBetween(b.checkIn, b.checkOut))),
    0
  );
  return {
    nights,
    occupancy: Math.round((nights / days) * 100),
    revenue,
    pending: inMonth.filter((b) => b.status === "pending").length,
  };
}
