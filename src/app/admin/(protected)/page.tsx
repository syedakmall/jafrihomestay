import { getAdminProperty } from "@/src/lib/admin/current";
import { monthlyStats } from "@/src/lib/admin/stats";
import { verifySession } from "@/src/lib/auth/session";
import { getBookings } from "@/src/lib/db/bookings";
import type { Booking } from "@/src/lib/db/schema";
import { isActive } from "@/src/lib/bookings";
import { todayISO } from "@/src/lib/dates";
import { DashboardClient } from "@/src/components/admin/dashboard/DashboardClient";

const MONTHS_OF_HISTORY = 12;
const UPCOMING_SHOWN = 5;

const byCheckIn = (a: Booking, b: Booking) => a.checkIn.localeCompare(b.checkIn);

function earningsHistory(bookings: Booking[], now: Date) {
  return Array.from({ length: MONTHS_OF_HISTORY }, (_, i) => {
    const month = new Date(now.getFullYear(), now.getMonth() - (MONTHS_OF_HISTORY - 1 - i), 1);
    return {
      label: month.toLocaleDateString("en-GB", { month: "short" }),
      revenue: monthlyStats(bookings, month.getFullYear(), month.getMonth() + 1).revenue,
    };
  });
}

export default async function AdminToday() {
  const [session, data] = await Promise.all([verifySession(), getAdminProperty()]);
  const now = new Date();
  const today = todayISO();
  const bookings = await getBookings(data.property.id);
  const active = bookings.filter(isActive);

  return (
    <DashboardClient
      username={session?.username ?? ""}
      today={today}
      stats={monthlyStats(bookings, now.getFullYear(), now.getMonth() + 1)}
      months={earningsHistory(bookings, now)}
      pending={bookings.filter((b) => b.status === "pending").sort(byCheckIn)}
      upcoming={bookings.filter((b) => b.status === "confirmed" && b.checkIn > today).sort(byCheckIn).slice(0, UPCOMING_SHOWN)}
      house={{
        arriving: active.filter((b) => b.checkIn === today),
        leaving: active.filter((b) => b.checkOut === today),
        staying: active.filter((b) => b.checkIn < today && b.checkOut > today),
      }}
    />
  );
}
