import { getAdminProperty } from "@/src/lib/admin/current";
import { getBookings } from "@/src/lib/db/bookings";
import { rulesFor } from "@/src/lib/pricing";
import { CalendarClient } from "@/src/components/admin/calendar/CalendarClient";

export const metadata = { title: "Calendar" };

export default async function AdminCalendar() {
  const data = await getAdminProperty();
  const bookings = (await getBookings(data.property.id))
    .filter((b) => b.status !== "cancelled")
    .map((b) => ({ id: b.id, guest: b.guestName, checkIn: b.checkIn, checkOut: b.checkOut, status: b.status }));

  return (
    <CalendarClient
      key={data.property.id}
      propertyId={data.property.id}
      rules={rulesFor(data.property, data.rateOverrides)}
      bookings={bookings}
      blocked={data.blockedDates.map((d) => ({ date: d.date, reason: d.reason }))}
    />
  );
}
