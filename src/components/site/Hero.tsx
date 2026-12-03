"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useLocale } from "@/src/i18n/LocaleContext";
import type { Property, Room } from "@/src/lib/db/schema";
import { StayArt } from "./HouseArt";
import { waLink } from "@/src/lib/wa";

export function Hero({
  property,
  rooms,
  exterior,
  phone,
  bookHref,
}: {
  property: Property;
  rooms: Room[];
  exterior: string | null;
  phone: string;
  bookHref: string;
}) {
  const { t, locale } = useLocale();
  const bedrooms = rooms.filter((r) => r.bed).length;
  const title = (locale === "bm" ? property.taglineBm : property.taglineEn) || property.name;
  const lead = locale === "bm" ? property.descriptionBm : property.descriptionEn || property.descriptionBm;

  // only show facts the owner has actually filled in
  const facts = [
    { n: `RM${property.baseRate}`, label: t.hero.perNight },
    ...(bedrooms > 0 ? [{ n: String(bedrooms), label: t.hero.facts.rooms }] : []),
    ...(rooms.length > 0 ? [{ n: String(property.maxGuests), label: t.hero.facts.guests }] : []),
  ];

  const waText =
    locale === "bm"
      ? `Salam, saya nak tanya pasal ${property.shortName || property.name}.`
      : `Hi, I'd like to ask about ${property.shortName || property.name}.`;

  return (
    <section id="top" className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-8 pb-16 sm:px-8 md:grid-cols-[1fr_1.1fr] md:pt-14 md:pb-24">
      <div>
        <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm text-ink-soft transition-colors hover:text-ink">
          <ArrowLeft size={16} aria-hidden /> {t.nav.allStays}
        </Link>
        <p className="text-ink-soft">{property.area}</p>
        <h1 className="mt-3 font-display text-5xl leading-[1.02] tracking-[-0.03em] sm:text-6xl lg:text-7xl">{title}</h1>
        <p className="mt-5 max-w-md text-lg text-ink-soft">{lead}</p>

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Link
            href={bookHref}
            className="inline-flex h-13 items-center rounded-full bg-accent px-7 font-semibold text-ink transition-transform duration-200 ease-out hover:-translate-y-0.5 active:translate-y-0"
          >
            {t.hero.cta}
          </Link>
          {phone && (
            <a
              href={waLink(phone, waText)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline decoration-go decoration-[3px] underline-offset-[6px] transition-colors hover:decoration-accent"
            >
              {t.hero.whatsapp}
            </a>
          )}
        </div>

        <dl className="mt-10 flex max-w-md gap-10 border-t border-line pt-6">
          {facts.map((f) => (
            <div key={f.label}>
              <dt className="text-sm text-ink-soft">{f.label}</dt>
              <dd className="num font-display text-2xl sm:text-3xl">{f.n}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="relative">
        <div className="overflow-hidden rounded-[2rem] bg-tint-soft">
          {exterior ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={exterior} alt={property.name} className="aspect-[4/3] w-full object-cover object-[28%_center]" />
          ) : (
            <StayArt kind={property.kind} className="block aspect-[6/4.4] w-full" />
          )}
        </div>
        <div className="absolute -bottom-5 left-6 rotate-[-3deg] rounded-2xl border border-ink bg-white px-4 py-2.5 text-sm">
          Check-in {property.checkInTime}
          <span className="mx-2 text-accent">/</span>
          Check-out {property.checkOutTime}
        </div>
      </div>
    </section>
  );
}
