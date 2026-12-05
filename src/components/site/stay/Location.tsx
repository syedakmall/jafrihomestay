"use client";

import { useLocale } from "@/src/i18n/LocaleProvider";
import type { NearbyPlace } from "@/src/lib/db/properties";
import type { Property } from "@/src/lib/db/schema";
import { stayName } from "@/src/lib/property";
import { StayMap } from "../shared/StayMap";
import { Container, SectionTitle, outlineButton } from "../shared/ui";

export function Location({ property, nearby }: { property: Property; nearby: NearbyPlace[] }) {
  const { t, locale } = useLocale();
  const coords = `${property.lat},${property.lng}`;

  return (
    <section id="location" className="bg-tint-soft py-20 md:py-28">
      <Container>
        <SectionTitle>{t.location.title}</SectionTitle>

        <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div className="h-[380px] overflow-hidden rounded-3xl border border-ink sm:h-[460px]">
            <StayMap pins={[{ lat: property.lat, lng: property.lng, label: stayName(property) }]} />
          </div>

          <div className="flex flex-col">
            <p className="text-lg">{property.address}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={`https://waze.com/ul?ll=${coords}&navigate=yes`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center rounded-full bg-ink px-5 font-semibold text-white transition-transform duration-200 ease-out hover:-translate-y-0.5"
              >
                {t.location.waze}
              </a>
              <a href={`https://maps.google.com/?q=${coords}`} target="_blank" rel="noopener noreferrer" className={`${outlineButton} h-11 px-5`}>
                {t.location.gmaps}
              </a>
            </div>

            {nearby.length > 0 && (
              <>
                <h3 className="mt-10 text-sm text-ink-soft">{t.location.nearby}</h3>
                <ul className="mt-2 divide-y divide-line border-y border-line">
                  {nearby.map((place) => (
                    <li key={place.en} className="flex items-baseline justify-between gap-4 py-3">
                      <span>{locale === "bm" ? place.bm : place.en}</span>
                      <span className="num shrink-0 text-ink-soft">{place.dist}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
