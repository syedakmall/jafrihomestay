"use client";

import { LocaleProvider } from "@/src/i18n/LocaleContext";
import type { PropertyData } from "@/src/lib/db/queries";
import { fromISO } from "@/src/lib/pricing";
import { Nav } from "./Nav";
import { Booking } from "./Booking";
import { Footer } from "./Footer";

export function BookingShell({
  data,
  unavailableDates,
  homeHref,
  checkIn,
}: {
  data: PropertyData;
  unavailableDates: string[];
  homeHref: string;
  checkIn?: string;
}) {
  const bookHref = homeHref === "/" ? "/book" : `${homeHref}/book`;
  // only honour a preselected check-in that is a real, open, future night
  const valid =
    checkIn && /^\d{4}-\d{2}-\d{2}$/.test(checkIn) && !unavailableDates.includes(checkIn) && fromISO(checkIn) >= new Date(new Date().toDateString())
      ? fromISO(checkIn)
      : undefined;

  const brand = data.property.shortName || data.property.name;

  return (
    <LocaleProvider host={data.contacts[0]?.name || "kami"}>
      <Nav brand={brand} homeHref={homeHref} bookHref={bookHref} onBookPage />
      <main className="flex-1">
        <Booking
          property={data.property}
          rateOverrides={data.rateOverrides}
          unavailableDates={unavailableDates}
          homeHref={homeHref}
          initialCheckIn={valid}
        />
      </main>
      <Footer title={brand} area={data.property.area} address={data.property.address} contacts={data.contacts} />
    </LocaleProvider>
  );
}
