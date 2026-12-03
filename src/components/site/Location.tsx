"use client";

import dynamic from "next/dynamic";
import { useLocale } from "@/src/i18n/LocaleContext";
import type { Property } from "@/src/lib/db/schema";

const MapInner = dynamic(() => import("./MapInner"), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-well" />,
});

export function Location({ property, nearby }: { property: Property; nearby: { bm: string; en: string; dist: string }[] }) {
  const { t, locale } = useLocale();

  return (
    <section id="location" className="bg-tint-soft py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <h2 className="font-display text-4xl tracking-[-0.02em] sm:text-5xl">{t.location.title}</h2>

        <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div className="h-[380px] overflow-hidden rounded-3xl border border-ink sm:h-[460px]">
            <MapInner pins={[{ lat: property.lat, lng: property.lng, label: property.shortName || property.name }]} />
          </div>

          <div className="flex flex-col">
            <p className="text-lg">{property.address}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={`https://waze.com/ul?ll=${property.lat},${property.lng}&navigate=yes`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center rounded-full bg-ink px-5 font-semibold text-white transition-transform duration-200 ease-out hover:-translate-y-0.5"
              >
                {t.location.waze}
              </a>
              <a
                href={`https://maps.google.com/?q=${property.lat},${property.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center rounded-full border border-ink px-5 font-semibold transition-colors hover:bg-white"
              >
                {t.location.gmaps}
              </a>
            </div>

            {nearby.length > 0 && (
              <>
                <h3 className="mt-10 text-sm text-ink-soft">{t.location.nearby}</h3>
                <ul className="mt-2 divide-y divide-line border-y border-line">
                  {nearby.map((n) => (
                    <li key={n.en} className="flex items-baseline justify-between gap-4 py-3">
                      <span>{locale === "bm" ? n.bm : n.en}</span>
                      <span className="num shrink-0 text-ink-soft">{n.dist}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
