"use client";

import { useRef, useState } from "react";
import { BedDouble, Fan, Snowflake, Sofa, X } from "lucide-react";
import { useLocale } from "@/src/i18n/LocaleProvider";
import { amenityGroups } from "@/src/i18n/messages";
import { iconFor } from "@/src/components/icons";
import type { Amenity } from "@/src/lib/db/properties";
import type { ImageRow, Room } from "@/src/lib/db/schema";
import { Container, SectionTitle } from "../shared/ui";

const PLACEHOLDER_TINTS = ["bg-tint", "bg-accent", "bg-tint-soft", "bg-well-deep"];

function groupByCategory(amenities: Amenity[]): [string, Amenity[]][] {
  const groups = new Map<string, Amenity[]>();
  for (const amenity of amenities) groups.set(amenity.category, [...(groups.get(amenity.category) ?? []), amenity]);
  return [...groups];
}

function RoomCard({ room, photo, index, onOpen }: { room: Room; photo?: ImageRow; index: number; onOpen: (photo: ImageRow) => void }) {
  const { t, locale } = useLocale();
  const name = locale === "bm" ? room.name : room.nameEn || room.name;
  const Icon = room.bed ? BedDouble : Sofa;
  const bed = room.bed ? (locale === "bm" ? room.bed : room.bed.replace("katil", "bed")) : t.rooms.sofaBed;

  return (
    <li className="group">
      <button
        type="button"
        disabled={!photo}
        onClick={() => photo && onOpen(photo)}
        className="block w-full overflow-hidden rounded-3xl text-left disabled:cursor-default"
        aria-label={photo ? name : undefined}
      >
        {photo ? (
          <img
            src={photo.path}
            alt={photo.caption || name}
            loading="lazy"
            className="aspect-[4/3] w-full object-cover transition-transform duration-[420ms] ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className={`grid aspect-[4/3] w-full place-items-center ${PLACEHOLDER_TINTS[index % PLACEHOLDER_TINTS.length]}`}>
            <Icon size={44} strokeWidth={1.6} className="text-ink" aria-hidden />
          </div>
        )}
      </button>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-xl">{name}</h3>
          <p className="text-sm text-ink-soft">{bed}</p>
        </div>
        <span className="mt-1 inline-flex shrink-0 items-center gap-1.5 rounded-full bg-paper px-2.5 py-1 text-sm">
          {room.hasAircond ? <Snowflake size={14} aria-hidden /> : <Fan size={14} aria-hidden />}
          {room.hasAircond ? t.rooms.aircond : t.rooms.fan}
        </span>
      </div>
    </li>
  );
}

function Amenities({ groups, divided }: { groups: [string, Amenity[]][]; divided: boolean }) {
  const { t, locale } = useLocale();

  return (
    <div className={`grid gap-10 md:grid-cols-[14rem_1fr] ${divided ? "mt-20 border-t border-line pt-12" : ""}`}>
      <h3 className="font-display text-2xl">{t.rooms.inside}</h3>
      <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
        {groups.map(([category, items]) => (
          <div key={category}>
            <h4 className="text-sm text-ink-soft">{amenityGroups[locale][category] ?? category}</h4>
            <ul className="mt-3 space-y-2.5">
              {items.map((amenity, i) => {
                const Icon = iconFor(amenity.icon);
                return (
                  <li key={i} className="flex items-center gap-3">
                    <Icon size={18} strokeWidth={1.8} className="shrink-0 text-accent-deep" aria-hidden />
                    {locale === "bm" ? amenity.bm : amenity.en}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Rooms({ rooms, images, amenities }: { rooms: Room[]; images: ImageRow[]; amenities: Amenity[] }) {
  const { t } = useLocale();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<ImageRow | null>(null);
  const groups = groupByCategory(amenities);

  if (rooms.length === 0 && groups.length === 0) return null;

  const show = (photo: ImageRow) => {
    setOpen(photo);
    dialogRef.current?.showModal();
  };

  return (
    <section id="rooms" className="bg-well py-20 md:py-28">
      <Container>
        {rooms.length > 0 && (
          <>
            <SectionTitle>{t.rooms.title}</SectionTitle>
            <ul className="mt-12 grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-5">
              {rooms.map((room, i) => (
                <RoomCard key={room.id} room={room} index={i} photo={images.find((img) => img.roomId === room.id)} onOpen={show} />
              ))}
            </ul>
          </>
        )}

        {groups.length > 0 && <Amenities groups={groups} divided={rooms.length > 0} />}
      </Container>

      <dialog
        ref={dialogRef}
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === dialogRef.current && dialogRef.current?.close()}
        className="m-auto max-h-[90vh] max-w-4xl overflow-visible bg-transparent p-0"
      >
        {open && (
          <figure className="relative">
            <img src={open.path} alt={open.caption} className="max-h-[82vh] w-auto rounded-2xl" />
            {open.caption && <figcaption className="mt-3 text-center text-white">{open.caption}</figcaption>}
            <button
              onClick={() => dialogRef.current?.close()}
              className="absolute -top-3 -right-3 grid h-10 w-10 place-items-center rounded-full bg-white text-ink"
              aria-label={t.rooms.close}
            >
              <X size={18} />
            </button>
          </figure>
        )}
      </dialog>
    </section>
  );
}
