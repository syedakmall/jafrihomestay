"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteImage, moveImage, updateImage, uploadImage } from "@/src/lib/admin/actions/photos";
import { Notice, PageHeader, type Message } from "../ui/primitives";
import { PhotoCard, type AdminPhoto, type RoomOption } from "./PhotoCard";
import { UploadZone } from "./UploadZone";

const captionFromFilename = (name: string) => name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ");

export function GalleryClient({ propertyId, rooms, images }: { propertyId: number; rooms: RoomOption[]; images: AdminPhoto[] }) {
  const router = useRouter();
  const [uploading, setUploading] = useState(0);
  const [message, setMessage] = useState<Message | null>(null);
  const [busy, start] = useTransition();

  const ordered = [...images].sort((a, b) => a.sort - b.sort || a.id - b.id);
  const coverId = ordered.find((img) => img.roomId === null)?.id;

  const upload = async (files: FileList) => {
    const list = Array.from(files).filter((file) => file.type.startsWith("image/"));
    if (list.length === 0) return setMessage({ kind: "err", text: "Pick image files (JPG, PNG or WebP)." });
    setMessage(null);
    setUploading(list.length);
    let failed = 0;
    for (const file of list) {
      if (!(await uploadImage(propertyId, null, captionFromFilename(file.name), file)).ok) failed++;
      setUploading((n) => n - 1);
    }
    setMessage(
      failed
        ? { kind: "err", text: `${failed} photo(s) didn't upload. Each must be under 8 MB.` }
        : { kind: "ok", text: "Uploaded. Tag each photo with its room so it shows on the right card." }
    );
    router.refresh();
  };

  const run = (action: () => Promise<unknown>, reload = true) =>
    start(async () => {
      await action();
      if (reload) router.refresh();
    });

  const remove = (photo: AdminPhoto) => {
    if (window.confirm("Delete this photo? This can't be undone.")) run(() => deleteImage(photo.id));
  };

  return (
    <div>
      <PageHeader title="Photos" lead="The first untagged photo becomes the big picture at the top of the website. Tagged photos appear on their room." />

      <UploadZone uploading={uploading} onFiles={upload} />
      <Notice message={message} className="mt-4" />

      {ordered.length === 0 ? (
        <p className="mt-8 text-center text-ink-soft">No photos yet. Until you add some, the website shows a drawing of the house.</p>
      ) : (
        <ul className="mt-8 grid grid-cols-[repeat(auto-fill,minmax(min(100%,15rem),1fr))] gap-5">
          {ordered.map((photo, i) => (
            <PhotoCard
              key={photo.id}
              photo={photo}
              rooms={rooms}
              isCover={photo.id === coverId}
              isFirst={i === 0}
              isLast={i === ordered.length - 1}
              busy={busy}
              onCaption={(caption) => run(() => updateImage(photo.id, { caption, roomId: photo.roomId }), false)}
              onRoom={(roomId) => run(() => updateImage(photo.id, { caption: photo.caption, roomId }))}
              onMove={(direction) => run(() => moveImage(propertyId, photo.id, direction))}
              onDelete={() => remove(photo)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
