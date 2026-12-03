import { getAdminProperty } from "@/src/lib/admin/current";
import { getMonthlyStats, getBookings, toISO } from "@/src/lib/db/queries";
import { verifySession } from "@/src/lib/auth/session";
import { DashboardClient } from "@/src/components/admin/DashboardClient";

export default async function AdminToday() {
  const session = await verifySession();
  const data = await getAdminProperty();
  const now = new Date();
  const today = toISO(now);
  const all = getBookings(data.property.id);
  const active = all.filter((b) => b.status === "confirmed" || b.status === "pending");

  const months: { label: string; revenue: number; occupancy: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const s = getMonthlyStats(data.property.id, d.getFullYear(), d.getMonth() + 1);
    months.push({ label: d.toLocaleDateString("en-GB", { month: "short" }), revenue: s.revenue, occupancy: s.occupancy });
  }

  return (
    <DashboardClient
      username={session?.username ?? ""}
      today={today}
      stats={getMonthlyStats(data.property.id, now.getFullYear(), now.getMonth() + 1)}
      months={months}
      pending={all.filter((b) => b.status === "pending").sort((a, b) => a.checkIn.localeCompare(b.checkIn))}
      arriving={active.filter((b) => b.checkIn === today)}
      leaving={active.filter((b) => b.checkOut === today)}
      staying={active.filter((b) => b.checkIn < today && b.checkOut > today)}
      upcoming={all
        .filter((b) => b.status === "confirmed" && b.checkIn > today)
        .sort((a, b) => a.checkIn.localeCompare(b.checkIn))
        .slice(0, 5)}
    />
  );
}
