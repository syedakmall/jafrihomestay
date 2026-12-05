"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useLocale } from "@/src/i18n/LocaleProvider";
import { outlineButton, primaryButton } from "../shared/ui";
import { PIN_PATH, ROAD_END, ROAD_START, ROAD_TRACK, TREES, VIEW_HEIGHT, VIEW_WIDTH } from "./road";
import { useRoadCar } from "./useRoadCar";

export type RoadStay = {
  id: number;
  name: string;
  href: string;
  bookHref: string;
  kindLabel: string;
  area: string;
  bedrooms: number;
  baseRate: number;
  description: string;
  cover: string | null;
};

const PIN_BOTTOM = `${(1 - ROAD_START.y / VIEW_HEIGHT) * 100}%`;

function pinAnchor(index: number) {
  return index === 0 ? { left: `${(ROAD_START.x / VIEW_WIDTH) * 100}%` } : { right: `${(1 - ROAD_END.x / VIEW_WIDTH) * 100}%` };
}

function StayPhotos({ stays, side, onPick }: { stays: RoadStay[]; side: number; onPick: (index: number) => void }) {
  const { t } = useLocale();

  return (
    <div className="relative flex items-end sm:justify-between">
      {stays.map((stay, i) => {
        const chosen = side === i;
        return (
          <button
            key={stay.id}
            type="button"
            onClick={() => onPick(i)}
            aria-pressed={chosen}
            aria-label={chosen ? stay.name : `${t.home.switchTo} ${stay.name}`}
            className={`relative block w-[60%] shrink-0 cursor-pointer overflow-hidden rounded-2xl border-0 p-0 transition-[transform,opacity] duration-[700ms] [transition-timing-function:cubic-bezier(0.34,1.3,0.64,1)] sm:w-[49%] sm:rounded-[2rem] ${
              i % 2 ? "bg-well" : "bg-tint-soft"
            } ${i === 0 ? "origin-bottom-left" : "-ml-[20%] origin-bottom-right sm:ml-0"} ${
              chosen ? "z-10 scale-100 shadow-xl" : "scale-[0.78] opacity-70 hover:scale-[0.82] hover:opacity-100"
            }`}
          >
            {stay.cover ? (
              <img src={stay.cover} alt={stay.name} loading="lazy" decoding="async" className="aspect-[6/4.4] w-full object-cover object-[28%_center]" />
            ) : (
              <div className="aspect-[6/4.4] w-full" />
            )}
          </button>
        );
      })}
    </div>
  );
}

function RoadScenery({ side }: { side: number }) {
  return (
    <>
      <use href="#roadtrack" style={{ stroke: "var(--well)" }} strokeWidth={76} strokeLinecap="round" fill="none" />
      <use href="#roadtrack" style={{ stroke: "var(--ink)" }} opacity={0.18} strokeWidth={46} strokeLinecap="round" fill="none" filter="url(#roadshadow)" transform="translate(0 6)" />
      <use href="#roadtrack" style={{ stroke: "var(--white)" }} strokeWidth={46} strokeLinecap="round" fill="none" />
      <use href="#roadtrack" style={{ stroke: "var(--ink)" }} strokeWidth={41} strokeLinecap="round" fill="none" />
      <use href="#roadtrack" style={{ stroke: "var(--tint)" }} strokeWidth={2.5} strokeDasharray="12 12" strokeLinecap="round" fill="none" />

      {[ROAD_START, ROAD_END].map((point, i) => (
        <circle
          key={i}
          cx={point.x}
          cy={point.y}
          r={9}
          style={{ fill: side === i ? "var(--accent)" : "var(--white)", stroke: "var(--ink)" }}
          strokeWidth={2}
          className="transition-[fill] duration-300"
        />
      ))}

      {TREES.map((tree, i) => (
        <g key={i} transform={`translate(${tree.x} ${tree.y}) scale(${tree.scale})`}>
          <ellipse cx="0" cy="10" rx="11" ry="3" style={{ fill: "var(--ink)" }} opacity={0.12} />
          <rect x="-2" y="-2" width="4" height="12" rx="2" style={{ fill: "var(--go-deep)" }} />
          <circle cx="0" cy="-9" r="11" style={{ fill: "var(--go)" }} />
          <circle cx="-5" cy="-13" r="5" style={{ fill: "var(--tint)" }} opacity={0.6} />
        </g>
      ))}
    </>
  );
}

function Car({ carRef }: { carRef: React.RefObject<SVGGElement | null> }) {
  return (
    <g ref={carRef} className="will-change-transform">
      <ellipse cx="0" cy="6" rx="18" ry="3.5" style={{ fill: "var(--ink)" }} opacity={0.35} />
      <rect x="-18" y="-9" width="36" height="13" rx="6" style={{ fill: "var(--white)" }} />
      <path d="M-9 -9 C-7 -15 3 -15 5 -9 Z" style={{ fill: "var(--well-deep)" }} />
      <rect x="13" y="-6.5" width="5" height="3.5" rx="1.75" style={{ fill: "var(--tint)" }} />
      <rect x="-18" y="-6.5" width="4" height="3.5" rx="1.75" style={{ fill: "var(--accent)" }} />
      <circle cx="-10" cy="4.5" r="3.6" style={{ fill: "var(--ink)" }} />
      <circle cx="10" cy="4.5" r="3.6" style={{ fill: "var(--ink)" }} />
    </g>
  );
}

function RoadPin({ stay, index, here, onPick }: { stay: RoadStay; index: number; here: boolean; onPick: (index: number) => void }) {
  const { t } = useLocale();
  const first = index === 0;

  return (
    <button
      type="button"
      onClick={() => onPick(index)}
      aria-pressed={here}
      aria-label={here ? stay.name : `${t.home.switchTo} ${stay.name}`}
      style={{ ...pinAnchor(index), bottom: PIN_BOTTOM }}
      className={`absolute z-30 flex cursor-pointer flex-col gap-1 border-0 bg-transparent p-0 ${first ? "-translate-x-[13px] items-start" : "translate-x-[13px] items-end"}`}
    >
      <span
        className={`flex max-w-[56vw] items-center gap-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-[transform,opacity] duration-300 sm:max-w-none sm:text-sm ${
          here ? "px-1 text-ink" : "border border-ink bg-white px-3 py-1.5 text-ink shadow-sm hover:-translate-y-0.5"
        }`}
      >
        {!here && first && <ArrowLeft size={14} aria-hidden className="shrink-0" />}
        <span className="truncate">{stay.name}</span>
        {!here && !first && <ArrowRight size={14} aria-hidden className="shrink-0" />}
      </span>
      <svg width="26" height="32" viewBox="0 0 48 60" aria-hidden className={`transition-transform duration-300 ${here ? "scale-110" : "opacity-80"}`}>
        <path d={PIN_PATH} style={{ fill: here ? "var(--accent)" : "var(--white)", stroke: "var(--ink)" }} strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="24" cy="22" r="12" style={{ fill: here ? "var(--white)" : "var(--tint-soft)" }} />
        <path d="M18 22.5 L24 16.5 L30 22.5 M20.5 21 V27 H27.5 V21" fill="none" style={{ stroke: "var(--ink)" }} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

function StayCard({ stay }: { stay: RoadStay }) {
  const { t } = useLocale();

  return (
    <div aria-live="polite" className="mx-auto mt-10 max-w-xl">
      <div key={stay.id} className="animate-[card-cross_500ms_ease-out_both]">
        <p className="text-sm text-ink-soft">
          {stay.kindLabel}
          {stay.bedrooms > 0 && `, ${stay.bedrooms} ${t.home.bedrooms}`}
        </p>
        <h2 className="mt-1 font-display text-3xl tracking-[-0.02em]">
          <Link href={stay.href} className="hover:text-accent-deep">{stay.name}</Link>
        </h2>
        <p className="mt-1 text-ink-soft">{stay.area}</p>
        <p className="num mt-1 font-display text-3xl">
          RM{stay.baseRate}
          <span className="font-sans text-sm text-ink-soft"> {t.hero.perNight}</span>
        </p>
        <p className="mt-4 text-ink-soft">{stay.description}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={stay.bookHref} className={`${primaryButton} h-12 px-6`}>
            {t.home.book}
          </Link>
          <Link href={stay.href} className={`${outlineButton} h-12 px-6`}>
            {t.home.view}
          </Link>
        </div>
      </div>
    </div>
  );
}

export function RoadStayPicker({ stays }: { stays: RoadStay[] }) {
  const { t } = useLocale();
  const { side, dragging, svgRef, trackRef, carRef, sliderHandlers, pick } = useRoadCar();
  const active = stays[side] ?? stays[0];

  return (
    <div className="relative mx-auto w-full max-w-4xl">
      <StayPhotos stays={stays} side={side} onPick={pick} />

      <div className="relative mx-auto mt-4 px-1 pt-14 pb-2 sm:mt-2 sm:px-2 sm:pt-14">
        <p className="sr-only">{t.home.chooseStayHint}</p>
        <div className="relative">
          <svg ref={svgRef} viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`} aria-hidden className="block h-auto w-full overflow-visible">
            <defs>
              <path ref={trackRef} id="roadtrack" d={ROAD_TRACK} fill="none" />
              <filter id="roadshadow" x="-10%" y="-40%" width="120%" height="180%">
                <feGaussianBlur stdDeviation="6" />
              </filter>
            </defs>
            <RoadScenery side={side} />
            <Car carRef={carRef} />
          </svg>

          <div
            role="slider"
            aria-label={t.home.chooseStay}
            aria-valuemin={0}
            aria-valuemax={1}
            aria-valuenow={side}
            aria-valuetext={active.name}
            tabIndex={0}
            {...sliderHandlers}
            className={`absolute inset-0 z-20 touch-none ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
          />

          {stays.map((stay, i) => (
            <RoadPin key={stay.id} stay={stay} index={i} here={side === i} onPick={pick} />
          ))}
        </div>
      </div>

      <StayCard stay={active} />
    </div>
  );
}
