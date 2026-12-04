"use client";

import { LocaleProvider } from "@/src/i18n/LocaleProvider";
import type { PropertyData } from "@/src/lib/db/properties";
import { isISODate, parseISODate, startOfToday } from "@/src/lib/dates";
import { bookingHref, stayHref, stayName } from "@/src/lib/property";
import { Nav } from "../layout/Nav";
import { Footer } from "../layout/Footer";
import { Booking } from "./Booking";

function openCheckIn(value: string | undefined, unavailableDates: string[]): Date | undefined {
  if (!isISODate(value) || unavailableDates.includes(value)) return undefined;
  const date = parseISODate(value);
  return date >= startOfToday() ? date : undefined;
}

export function BookingShell({ data, unavailableDates, checkIn }: { data: PropertyData; unavailableDates: string[]; checkIn?: string }) {
  const { property } = data;
  const name = stayName(property);
  const home = stayHref(property);

  return (
    <LocaleProvider>
      <Nav brand={name} homeHref={home} bookHref={bookingHref(property)} onBookPage />
      <main className="flex-1">
        <Booking
          property={property}
          rateOverrides={data.rateOverrides}
          unavailableDates={unavailableDates}
          homeHref={home}
          initialCheckIn={openCheckIn(checkIn, unavailableDates)}
        />
      </main>
      <Footer title={name} area={property.area} address={property.address} contacts={data.contacts} />
    </LocaleProvider>
  );
}
