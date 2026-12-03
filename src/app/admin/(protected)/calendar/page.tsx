import { getAdminProperty } from "@/src/lib/admin/current";
import { getBookings } from "@/src/lib/db/queries";
import { AdminCalendarClient } from "@/src/components/admin/AdminCalendarClient";

export const metadata = { title: "Calendar" };

export default async function AdminCalendar() {
  const data = await getAdminProperty();
  return (
    <AdminCalendarClient
      key={data.property.id}
      propertyId={data.property.id}
      rules={{ baseRate: data.property.baseRate, weekendRate: data.property.weekendRate, overrides: data.rateOverrides }}
      bookings={getBookings(data.property.id)
        .filter((b) => b.status !== "cancelled")
        .map((b) => ({ id: b.id, guest: b.guestName, checkIn: b.checkIn, checkOut: b.checkOut, status: b.status }))}
      blocked={data.blockedDates.map((d) => ({ date: d.date, reason: d.reason }))}
    />
  );
}
