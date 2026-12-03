"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { LocaleProvider, useLocale } from "@/src/i18n/LocaleContext";
import type { PropertyData } from "@/src/lib/db/queries";
import { Nav } from "./Nav";
import { Footer } from "./Footer";
import { StayArt } from "./HouseArt";

const MapInner = dynamic(() => import("./MapInner"), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-well" />,
});

/** Landing page listing every stay. */
export function HomeShell({ stays }: { stays: PropertyData[] }) {
  const contacts = [...new Map(stays.flatMap((s) => s.contacts).map((c) => [c.phone.replace(/\D/g, ""), c])).values()];
  const brand = "Pahang Homestay";

  return (
    <LocaleProvider>
      <Nav brand={brand} homeHref="/" />
      <main className="flex-1">
        <Stays stays={stays} />
      </main>
      <Footer title={brand} area={[...new Set(stays.map((s) => s.property.area.split(",").pop()!.trim()))].join(" & ") + ", Pahang"} contacts={contacts} />
    </LocaleProvider>
  );
}

function Stays({ stays }: { stays: PropertyData[] }) {
  const { t, locale } = useLocale();

  return (
    <>
      <section className="mx-auto max-w-6xl px-5 pt-10 pb-14 sm:px-8 md:pt-16">
        <h1 className="max-w-3xl font-display text-5xl leading-[1.02] tracking-[-0.03em] sm:text-6xl lg:text-7xl">{t.home.title}</h1>
        <p className="mt-5 max-w-xl text-lg text-ink-soft">{t.home.lead}</p>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-8 md:pb-28">
        <ul className="grid gap-8 md:grid-cols-2">
          {stays.map((s, i) => {
            const p = s.property;
            const href = `/${p.slug}`;
            const cover = s.images.find((img) => img.roomId === null);
            const bedrooms = s.rooms.filter((r) => r.bed).length;
            return (
              <li key={p.id} className="group flex flex-col">
                <Link href={href} className={`block overflow-hidden rounded-[2rem] ${i % 2 ? "bg-well" : "bg-tint-soft"}`}>
                  {cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={cover.path} alt={p.name} className="aspect-[6/4.4] w-full object-cover object-[28%_center] transition-transform duration-[420ms] ease-out group-hover:scale-[1.02]" />
                  ) : (
                    <StayArt kind={p.kind} className="block aspect-[6/4.4] w-full transition-transform duration-[420ms] ease-out group-hover:scale-[1.02]" />
                  )}
                </Link>
                <div className="mt-6 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm text-ink-soft">
                      {p.kind === "condo" ? t.home.condo : t.home.house}
                      {bedrooms > 0 && `, ${bedrooms} ${t.hero.facts.rooms}`}
                    </p>
                    <h2 className="mt-1 font-display text-3xl tracking-[-0.02em]">
                      <Link href={href} className="hover:text-accent-deep">{p.shortName || p.name}</Link>
                    </h2>
                    <p className="mt-1 text-ink-soft">{p.area}</p>
                  </div>
                  <p className="shrink-0 text-right">
                    <span className="num block font-display text-3xl">RM{p.baseRate}</span>
                    <span className="text-sm text-ink-soft">{t.hero.perNight}</span>
                  </p>
                </div>
                <p className="mt-4 max-w-md text-ink-soft">{locale === "bm" ? p.descriptionBm : p.descriptionEn || p.descriptionBm}</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href={`${href}/book`} className="inline-flex h-12 items-center rounded-full bg-accent px-6 font-semibold text-ink transition-transform duration-200 ease-out hover:-translate-y-0.5">
                    {t.home.book}
                  </Link>
                  <Link href={href} className="inline-flex h-12 items-center rounded-full border border-ink px-6 font-semibold transition-colors hover:bg-white">
                    {t.home.view}
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="bg-tint-soft py-20 md:py-28">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <h2 className="font-display text-4xl tracking-[-0.02em] sm:text-5xl">{t.home.mapTitle}</h2>
          <div className="mt-10 h-[420px] overflow-hidden rounded-3xl border border-ink sm:h-[500px]">
            <MapInner
              pins={stays.map((s) => ({
                lat: s.property.lat,
                lng: s.property.lng,
                label: s.property.shortName || s.property.name,
                href: `/${s.property.slug}`,
              }))}
            />
          </div>
        </div>
      </section>
    </>
  );
}
