import { getAdminProperty } from "@/src/lib/admin/current";
import { getBookings } from "@/src/lib/db/queries";
import { BookingsClient } from "@/src/components/admin/BookingsClient";

export const metadata = { title: "Bookings" };

export default async function AdminBookings({ searchParams }: { searchParams: Promise<{ open?: string; new?: string }> }) {
  const { open, new: isNew } = await searchParams;
  const data = await getAdminProperty();
  return (
    <BookingsClient
      key={data.property.id}
      propertyId={data.property.id}
      rules={{ baseRate: data.property.baseRate, weekendRate: data.property.weekendRate, overrides: data.rateOverrides }}
      bookings={getBookings(data.property.id)}
      openId={open ? Number(open) : null}
      startNew={isNew === "1"}
    />
  );
}
