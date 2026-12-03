import { getAdminProperty } from "@/src/lib/admin/current";

import { GalleryClient } from "@/src/components/admin/GalleryClient";

export default async function AdminGallery() {
  const data = await getAdminProperty();
  return (
    <GalleryClient
      key={data.property.id}
      propertyId={data.property.id}
      rooms={data.rooms.map((r) => ({ id: r.id, name: r.name, sort: r.sort }))}
      images={data.images.map((i) => ({
        id: i.id,
        roomId: i.roomId,
        path: i.path,
        caption: i.caption,
        sort: i.sort,
      }))}
    />
  );
}
