"use client";

import { LocaleProvider } from "@/src/i18n/LocaleContext";
import type { PropertyData } from "@/src/lib/db/queries";
import { Nav } from "./Nav";
import { Hero } from "./Hero";
import { Rooms } from "./Rooms";
import { BookTeaser } from "./BookTeaser";
import { Location } from "./Location";
import { Info } from "./Info";
import { Footer } from "./Footer";
import { MobileBar } from "./MobileBar";

export function SiteShell({
  data,
  unavailableDates,
  homeHref,
}: {
  data: PropertyData;
  unavailableDates: string[];
  homeHref: string;
}) {
  const exterior = data.images.find((i) => i.roomId === null) ?? null;
  const phone = data.contacts[0]?.phone ?? "";
  const bookHref = homeHref === "/" ? "/book" : `${homeHref}/book`;
  const host = data.contacts[0]?.name || "kami";
  const brand = data.property.shortName || data.property.name;
  const rules = { baseRate: data.property.baseRate, weekendRate: data.property.weekendRate, overrides: data.rateOverrides };

  return (
    <LocaleProvider host={host}>
      <Nav brand={brand} homeHref={homeHref} bookHref={bookHref} />
      <main className="flex-1">
        <Hero property={data.property} rooms={data.rooms} exterior={exterior?.path ?? null} phone={phone} bookHref={bookHref} />
        <Rooms rooms={data.rooms} images={data.images} amenities={data.amenities} />
        <BookTeaser bookHref={bookHref} rules={rules} unavailableDates={unavailableDates} />
        <Location property={data.property} nearby={data.nearby} />
        <Info property={data.property} rules={data.rules} />
      </main>
      <Footer title={brand} area={data.property.area} address={data.property.address} contacts={data.contacts} />
      <MobileBar baseRate={data.property.baseRate} bookHref={bookHref} />
    </LocaleProvider>
  );
}
