import { getAdminProperty } from "@/src/lib/admin/current";
import { GalleryClient } from "@/src/components/admin/gallery/GalleryClient";

export const metadata = { title: "Photos" };

export default async function AdminGallery() {
  const data = await getAdminProperty();
  return (
    <GalleryClient
      key={data.property.id}
      propertyId={data.property.id}
      rooms={data.rooms.map(({ id, name }) => ({ id, name }))}
      images={data.images.map(({ id, roomId, path, caption, sort }) => ({ id, roomId, path, caption, sort }))}
    />
  );
}
