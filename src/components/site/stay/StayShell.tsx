"use client";

import { LocaleProvider } from "@/src/i18n/LocaleProvider";
import type { PropertyData } from "@/src/lib/db/properties";
import { rulesFor } from "@/src/lib/pricing";
import { bookingHref, coverImage, stayHref, stayName } from "@/src/lib/property";
import { Nav } from "../layout/Nav";
import { Footer } from "../layout/Footer";
import { Hero } from "./Hero";
import { Gallery } from "./Gallery";
import { Rooms } from "./Rooms";
import { BookTeaser } from "./BookTeaser";
import { Location } from "./Location";
import { Info } from "./Info";
import { MobileBar } from "./MobileBar";

function galleryPhotos(data: PropertyData) {
  const cover = coverImage(data.images);
  const onRoomCards = new Set(data.rooms.map((room) => data.images.find((img) => img.roomId === room.id)?.id));
  return data.images.filter((img) => img.id !== cover?.id && !onRoomCards.has(img.id));
}

export function StayShell({ data, unavailableDates }: { data: PropertyData; unavailableDates: string[] }) {
  const { property } = data;
  const name = stayName(property);
  const home = stayHref(property);
  const book = bookingHref(property);

  return (
    <LocaleProvider>
      <Nav brand={name} homeHref={home} bookHref={book} />
      <main className="flex-1">
        <Hero property={property} rooms={data.rooms} cover={coverImage(data.images)?.path ?? null} phone={data.contacts[0]?.phone ?? ""} bookHref={book} />
        <Gallery photos={galleryPhotos(data)} />
        <Rooms rooms={data.rooms} images={data.images} amenities={data.amenities} />
        <BookTeaser bookHref={book} rules={rulesFor(property, data.rateOverrides)} unavailableDates={unavailableDates} />
        <Location property={property} nearby={data.nearby} />
        <Info property={property} rules={data.rules} />
      </main>
      <Footer title={name} area={property.area} address={property.address} contacts={data.contacts} />
      <MobileBar baseRate={property.baseRate} bookHref={book} />
    </LocaleProvider>
  );
}
