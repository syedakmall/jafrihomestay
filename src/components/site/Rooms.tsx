"use client";

import { useRef, useState } from "react";
import { Snowflake, Fan, BedDouble, Sofa, X } from "lucide-react";
import { useLocale } from "@/src/i18n/LocaleContext";
import type { ImageRow, Room } from "@/src/lib/db/schema";
import { iconFor } from "@/src/components/icons";

type Amenity = { icon: string; category: string; bm: string; en: string };

export function Rooms({ rooms, images, amenities }: { rooms: Room[]; images: ImageRow[]; amenities: Amenity[] }) {
  const { t, locale } = useLocale();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<ImageRow | null>(null);

  const photoFor = (roomId: number) => images.find((i) => i.roomId === roomId);
  const exteriorId = images.find((i) => i.roomId === null)?.id;
  const primary = new Set(rooms.map((r) => photoFor(r.id)?.id));
  const extra = images.filter((i) => i.id !== exteriorId && !primary.has(i.id));

  const groups = Object.entries(
    amenities.reduce<Record<string, Amenity[]>>((acc, a) => {
      (acc[a.category] ??= []).push(a);
      return acc;
    }, {})
  );

  if (rooms.length === 0 && groups.length === 0 && extra.length === 0) return null;

  const show = (img: ImageRow) => {
    setOpen(img);
    dialogRef.current?.showModal();
  };

  return (
    <section id="rooms" className="bg-well py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {rooms.length > 0 && (
        <>
        <h2 className="font-display text-4xl tracking-[-0.02em] sm:text-5xl">{t.rooms.title}</h2>

        <ul className="mt-12 grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-5">
          {rooms.map((r, i) => {
            const photo = photoFor(r.id);
            const name = locale === "bm" ? r.name : r.nameEn || r.name;
            const Icon = r.bed ? BedDouble : Sofa;
            return (
              <li key={r.id} className="group">
                <button
                  type="button"
                  disabled={!photo}
                  onClick={() => photo && show(photo)}
                  className="block w-full overflow-hidden rounded-3xl text-left disabled:cursor-default"
                  aria-label={photo ? name : undefined}
                >
                  {photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={photo.path}
                      alt={photo.caption || name}
                      loading="lazy"
                      className="aspect-[4/3] w-full object-cover transition-transform duration-[420ms] ease-out group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div
                      className={`grid aspect-[4/3] w-full place-items-center ${
                        ["bg-tint", "bg-accent", "bg-tint-soft", "bg-well-deep"][i % 4]
                      }`}
                    >
                      <Icon size={44} strokeWidth={1.6} className="text-ink" aria-hidden />
                    </div>
                  )}
                </button>
                <div className="mt-4 flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-xl">{name}</h3>
                    <p className="text-sm text-ink-soft">
                      {r.bed ? (locale === "bm" ? r.bed : r.bed.replace("katil", "bed")) : "Sofa bed & TV"}
                    </p>
                  </div>
                  <span className="mt-1 inline-flex shrink-0 items-center gap-1.5 rounded-full bg-paper px-2.5 py-1 text-sm">
                    {r.hasAircond ? <Snowflake size={14} aria-hidden /> : <Fan size={14} aria-hidden />}
                    {r.hasAircond ? t.rooms.aircond : t.rooms.fan}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>

        </>
        )}

        {extra.length > 0 && (
          <div className="mt-14">
            <h3 className="font-display text-2xl">{t.rooms.photos}</h3>
            <div className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(min(100%,11rem),1fr))] gap-3">
              {extra.map((img) => (
                <button key={img.id} onClick={() => show(img)} className="overflow-hidden rounded-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.path} alt={img.caption} loading="lazy" className="aspect-square w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        )}

        {groups.length > 0 && (
        <div className={`grid gap-10 md:grid-cols-[14rem_1fr] ${rooms.length + extra.length > 0 ? "mt-20 border-t border-line pt-12" : ""}`}>
          <h3 className="font-display text-2xl">{t.rooms.inside}</h3>
          <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {groups.map(([cat, items]) => (
              <div key={cat}>
                <h4 className="text-sm text-ink-soft">{t.rooms.cats[cat] ?? cat}</h4>
                <ul className="mt-3 space-y-2.5">
                  {items.map((a, i) => {
                    const Icon = iconFor(a.icon);
                    return (
                      <li key={i} className="flex items-center gap-3">
                        <Icon size={18} strokeWidth={1.8} className="shrink-0 text-accent-deep" aria-hidden />
                        {locale === "bm" ? a.bm : a.en}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
        )}
      </div>

      <dialog
        ref={dialogRef}
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === dialogRef.current && dialogRef.current?.close()}
        className="m-auto max-h-[90vh] max-w-4xl overflow-visible bg-transparent p-0"
      >
        {open && (
          <figure className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={open.path} alt={open.caption} className="max-h-[82vh] w-auto rounded-2xl" />
            {open.caption && <figcaption className="mt-3 text-center text-white">{open.caption}</figcaption>}
            <button
              onClick={() => dialogRef.current?.close()}
              className="absolute -top-3 -right-3 grid h-10 w-10 place-items-center rounded-full bg-white text-ink"
              aria-label="Tutup"
            >
              <X size={18} />
            </button>
          </figure>
        )}
      </dialog>
    </section>
  );
}
