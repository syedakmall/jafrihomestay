import { getAdminProperty } from "@/src/lib/admin/current";
import { ContentClient } from "@/src/components/admin/content/ContentClient";

export const metadata = { title: "House info" };

export default async function AdminContent() {
  const { property: p, rooms, contacts, rules, amenities, nearby } = await getAdminProperty();
  return (
    <ContentClient
      key={`${p.id}:${rooms.map((r) => r.id).join(",")}`}
      initial={{
        propertyId: p.id,
        name: p.name,
        shortName: p.shortName,
        kind: p.kind,
        area: p.area,
        taglineBm: p.taglineBm,
        taglineEn: p.taglineEn,
        address: p.address,
        descriptionBm: p.descriptionBm,
        descriptionEn: p.descriptionEn,
        maxGuests: p.maxGuests,
        checkInTime: p.checkInTime,
        checkOutTime: p.checkOutTime,
        deposit: p.deposit,
        contacts,
        rules,
        amenities,
        nearby,
        rooms: rooms.map(({ id, name, nameEn, bed, hasAircond, hasFan }) => ({ id, name, nameEn, bed, hasAircond, hasFan })),
      }}
    />
  );
}
