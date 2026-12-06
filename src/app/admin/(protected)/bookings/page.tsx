import { getAdminProperty } from "@/src/lib/admin/current";
import { getBookings } from "@/src/lib/db/bookings";
import { rulesFor } from "@/src/lib/pricing";
import { BookingsClient } from "@/src/components/admin/bookings/BookingsClient";

export const metadata = { title: "Bookings" };

type Props = { searchParams: Promise<{ open?: string; new?: string }> };

export default async function AdminBookings({ searchParams }: Props) {
  const [{ open, new: startNew }, data] = await Promise.all([searchParams, getAdminProperty()]);
  return (
    <BookingsClient
      key={data.property.id}
      propertyId={data.property.id}
      rules={rulesFor(data.property, data.rateOverrides)}
      bookings={await getBookings(data.property.id)}
      openId={open ? Number(open) : null}
      startNew={startNew === "1"}
    />
  );
}
