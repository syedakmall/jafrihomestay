"use client";

import Link from "next/link";
import { useLocale } from "@/src/i18n/LocaleProvider";
import type { Property, Room } from "@/src/lib/db/schema";
import { bedroomCount, description, stayName, tagline } from "@/src/lib/property";
import { waLink } from "@/src/lib/wa";
import { StayArt } from "../shared/StayArt";
import { BackLink, primaryButton } from "../shared/ui";

type HeroProps = {
  property: Property;
  rooms: Room[];
  cover: string | null;
  phone: string;
  bookHref: string;
};

export function Hero({ property, rooms, cover, phone, bookHref }: HeroProps) {
  const { t, locale } = useLocale();
  const bedrooms = bedroomCount(rooms);
  const name = stayName(property);
  const tourVideo = property.tourVideo || null;

  const facts = [
    { value: `RM${property.baseRate}`, label: t.hero.perNight },
    ...(bedrooms > 0 ? [{ value: String(bedrooms), label: t.hero.facts.rooms }] : []),
    ...(rooms.length > 0 ? [{ value: String(property.maxGuests), label: t.hero.facts.guests }] : []),
  ];

  const enquiry = locale === "bm" ? `Salam, saya nak tanya pasal ${name}.` : `Hi, I'd like to ask about ${name}.`;

  return (
    <section id="top" className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-8 pb-16 sm:px-8 md:grid-cols-[1fr_1.1fr] md:pt-14 md:pb-24">
      <div>
        <BackLink href="/" className="mb-3">{t.nav.allStays}</BackLink>
        <p className="text-ink-soft">{property.area}</p>
        <h1 className="mt-3 font-display text-5xl leading-[1.02] tracking-[-0.03em] sm:text-6xl lg:text-7xl">{tagline(property, locale)}</h1>
        <p className="mt-5 max-w-md text-lg text-ink-soft">{description(property, locale)}</p>

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Link href={bookHref} className={`${primaryButton} h-13 px-7`}>
            {t.hero.cta}
          </Link>
          {phone && (
            <a
              href={waLink(phone, enquiry)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center font-semibold underline decoration-go decoration-[3px] underline-offset-[6px] transition-colors hover:decoration-accent"
            >
              {t.hero.whatsapp}
            </a>
          )}
        </div>

        <dl className="mt-10 flex max-w-md gap-8 border-t border-line pt-6 sm:gap-10">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-sm text-ink-soft">{fact.label}</dt>
              <dd className="num font-display text-2xl sm:text-3xl">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className={`relative ${tourVideo ? "mb-6 sm:mb-0" : ""}`}>
        <div className="rotate-[-1.5deg] overflow-hidden rounded-[1.5rem] bg-tint-soft sm:rounded-[2rem]">
          {cover ? (
            <img src={cover} alt={property.name} className="aspect-[4/3] w-full object-cover object-[28%_center]" />
          ) : (
            <StayArt kind={property.kind} className="block aspect-[6/4.4] w-full" />
          )}
        </div>
        {tourVideo && (
          <div className="absolute -right-1 -bottom-8 w-[50%] rotate-[1.5deg] overflow-hidden rounded-2xl border-4 border-white shadow-lg sm:-right-12 sm:-bottom-6 sm:w-[52%] sm:rounded-[1.5rem]">
            <video
              src={tourVideo}
              autoPlay
              loop
              muted
              playsInline
              aria-label={`${property.name} ${t.hero.tourVideo}`}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        )}
        <div
          className={`absolute left-4 z-10 rotate-[-3deg] rounded-2xl border border-ink bg-white px-3 py-2 text-xs sm:left-6 sm:px-4 sm:py-2.5 sm:text-sm ${
            tourVideo ? "-top-4 sm:top-auto sm:-bottom-5" : "-bottom-5"
          }`}
        >
          Check-in {property.checkInTime}
          <span className="mx-2 text-accent">/</span>
          Check-out {property.checkOutTime}
        </div>
      </div>
    </section>
  );
}
