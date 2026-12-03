import { getAdminProperty } from "@/src/lib/admin/current";

import { ContentClient } from "@/src/components/admin/ContentClient";

export const metadata = { title: "House info" };

export default async function AdminContent() {
  const data = await getAdminProperty();
  const p = data.property;
  return (
    <ContentClient
      key={`${data.property.id}:${data.rooms.map((r) => r.id).join(",")}`}
      initial={{
        propertyId: p.id,
        name: p.name,
        descriptionBm: p.descriptionBm,
        descriptionEn: p.descriptionEn,
        address: p.address,
        maxGuests: p.maxGuests,
        checkInTime: p.checkInTime,
        checkOutTime: p.checkOutTime,
        deposit: p.deposit,
        contacts: data.contacts,
        rules: data.rules,
        amenities: data.amenities,
        shortName: p.shortName,
        kind: p.kind,
        area: p.area,
        taglineBm: p.taglineBm,
        taglineEn: p.taglineEn,
        nearby: data.nearby,
        rooms: data.rooms.map((r) => ({ id: r.id, name: r.name, nameEn: r.nameEn, bed: r.bed, hasAircond: r.hasAircond, hasFan: r.hasFan })),
      }}
    />
  );
}
