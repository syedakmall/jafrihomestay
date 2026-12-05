"use client";

import Link from "next/link";
import { LocaleProvider, useLocale } from "@/src/i18n/LocaleProvider";
import type { PropertyData } from "@/src/lib/db/properties";
import { bedroomCount, bookingHref, coverImage, description, stayHref, stayName } from "@/src/lib/property";
import { Nav } from "../layout/Nav";
import { Footer } from "../layout/Footer";
import { StayArt } from "../shared/StayArt";
import { StayMap } from "../shared/StayMap";
import { Container, SectionTitle } from "../shared/ui";
import { RoadStayPicker, type RoadStay } from "./RoadStayPicker";

const BRAND = "Pahang Homestay";

function uniqueContacts(stays: PropertyData[]) {
  return [...new Map(stays.flatMap((s) => s.contacts).map((c) => [c.phone.replace(/\D/g, ""), c])).values()];
}

function regionLabel(stays: PropertyData[]) {
  const towns = new Set(stays.map((s) => s.property.area.split(",").pop()!.trim()));
  return `${[...towns].join(" & ")}, Pahang`;
}

function StayGrid({ stays }: { stays: PropertyData[] }) {
  return (
    <ul className="grid gap-8 md:grid-cols-2">
      {stays.map(({ property, images }) => {
        const cover = coverImage(images);
        return (
          <li key={property.id} className="flex flex-col">
            <Link href={stayHref(property)} className="block overflow-hidden rounded-[2rem] bg-tint-soft">
              {cover ? (
                <img src={cover.path} alt={property.name} className="aspect-[6/4.4] w-full object-cover object-[28%_center]" />
              ) : (
                <StayArt kind={property.kind} className="block aspect-[6/4.4] w-full" />
              )}
            </Link>
            <h2 className="mt-4 font-display text-3xl tracking-[-0.02em]">
              <Link href={stayHref(property)}>{stayName(property)}</Link>
            </h2>
          </li>
        );
      })}
    </ul>
  );
}

function Stays({ stays }: { stays: PropertyData[] }) {
  const { t, locale } = useLocale();

  const roadStays: RoadStay[] = stays.map(({ property, rooms, images }) => ({
    id: property.id,
    name: stayName(property),
    href: stayHref(property),
    bookHref: bookingHref(property),
    kindLabel: property.kind === "condo" ? t.home.condo : t.home.house,
    area: property.area,
    bedrooms: bedroomCount(rooms),
    baseRate: property.baseRate,
    description: description(property, locale),
    cover: coverImage(images)?.path ?? null,
  }));

  return (
    <>
      <Container className="pt-10 pb-14 md:pt-16">
        <h1 className="max-w-3xl font-display text-5xl leading-[1.02] tracking-[-0.03em] sm:text-6xl lg:text-7xl">{t.home.title}</h1>
        <p className="mt-5 max-w-xl text-lg text-ink-soft">{t.home.lead}</p>
      </Container>

      <Container className="pb-20 md:pb-28">
        {roadStays.length === 2 ? <RoadStayPicker stays={roadStays} /> : <StayGrid stays={stays} />}
      </Container>

      <section className="bg-tint-soft py-20 md:py-28">
        <Container>
          <SectionTitle>{t.home.mapTitle}</SectionTitle>
          <div className="mt-10 h-[420px] overflow-hidden rounded-3xl border border-ink sm:h-[500px]">
            <StayMap
              pins={stays.map(({ property }) => ({ lat: property.lat, lng: property.lng, label: stayName(property), href: stayHref(property) }))}
            />
          </div>
        </Container>
      </section>
    </>
  );
}

export function HomeShell({ stays }: { stays: PropertyData[] }) {
  return (
    <LocaleProvider>
      <Nav brand={BRAND} homeHref="/" />
      <main className="flex-1">
        <Stays stays={stays} />
      </main>
      <Footer title={BRAND} area={regionLabel(stays)} contacts={uniqueContacts(stays)} />
    </LocaleProvider>
  );
}
