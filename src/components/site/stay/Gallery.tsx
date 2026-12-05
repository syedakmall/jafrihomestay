"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { useLocale } from "@/src/i18n/LocaleProvider";
import { prefersReducedMotion } from "@/src/hooks/useMediaQuery";
import type { ImageRow } from "@/src/lib/db/schema";
import { SectionTitle } from "../shared/ui";

const NO_SCROLLBAR = "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
const ARROW_BUTTON =
  "grid h-11 w-11 place-items-center rounded-full bg-white text-ink transition-opacity disabled:opacity-0";

export function Gallery({ photos }: { photos: ImageRow[] }) {
  const { t } = useLocale();
  const stageRef = useRef<HTMLUListElement>(null);
  const thumbsRef = useRef<HTMLUListElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);
  const [index, setIndex] = useState(0);
  const [full, setFull] = useState(false);

  const count = photos.length;
  const current = photos[Math.min(index, count - 1)];

  useEffect(() => {
    const row = thumbsRef.current;
    const thumb = row?.children[index] as HTMLElement | undefined;
    if (!row || !thumb) return;
    row.scrollTo({ left: thumb.offsetLeft - (row.clientWidth - thumb.clientWidth) / 2, behavior: "smooth" });
  }, [index]);

  if (count === 0) return null;

  const go = (i: number, instant = false) => {
    const stage = stageRef.current;
    if (!stage) return;
    const next = Math.max(0, Math.min(count - 1, i));
    setIndex(next);
    stage.scrollTo({ left: next * stage.clientWidth, behavior: instant || prefersReducedMotion() ? "instant" : "smooth" });
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    go(index + (e.key === "ArrowRight" ? 1 : -1), full);
  };

  const openFull = () => {
    setFull(true);
    dialogRef.current?.showModal();
  };

  const position = `${index + 1} / ${count}`;

  return (
    <section id="photos" className="py-20 md:py-28" aria-label={t.gallery.title}>
      <div className="mx-auto max-w-3xl px-5 sm:px-8" onKeyDown={onKey}>
        <SectionTitle>{t.gallery.title}</SectionTitle>

        <div className="relative mt-10">
          <ul
            ref={stageRef}
            onScroll={(e) => {
              const el = e.currentTarget;
              if (el.clientWidth) setIndex(Math.round(el.scrollLeft / el.clientWidth));
            }}
            className={`flex snap-x snap-mandatory overflow-x-auto rounded-3xl bg-tint-soft ${NO_SCROLLBAR}`}
          >
            {photos.map((img, i) => (
              <li key={img.id} className="aspect-[4/3] w-full shrink-0 snap-center">
                <button
                  type="button"
                  onClick={openFull}
                  tabIndex={i === index ? 0 : -1}
                  className="block h-full w-full cursor-zoom-in focus-visible:-outline-offset-4"
                  aria-label={`${t.gallery.open}: ${img.caption || i + 1}`}
                >
                  <img src={img.path} alt={img.caption} loading="lazy" className="h-full w-full object-contain" />
                </button>
              </li>
            ))}
          </ul>

          {count > 1 && (
            <div className="pointer-events-none absolute inset-x-3 top-1/2 flex -translate-y-1/2 justify-between">
              <button type="button" onClick={() => go(index - 1)} disabled={index === 0} className={`${ARROW_BUTTON} pointer-events-auto`} aria-label={t.gallery.prev}>
                <ChevronLeft size={20} aria-hidden />
              </button>
              <button type="button" onClick={() => go(index + 1)} disabled={index === count - 1} className={`${ARROW_BUTTON} pointer-events-auto`} aria-label={t.gallery.next}>
                <ChevronRight size={20} aria-hidden />
              </button>
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between gap-4">
          <p className="min-w-0 truncate" aria-live="polite">{current.caption}</p>
          <div className="flex shrink-0 items-center gap-3">
            <span className="num text-sm text-ink-soft">{position}</span>
            <button type="button" onClick={openFull} className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white transition-opacity hover:opacity-70" aria-label={t.gallery.open}>
              <Expand size={16} aria-hidden />
            </button>
          </div>
        </div>

        {count > 1 && (
          <ul ref={thumbsRef} className={`relative mt-3 flex gap-2 overflow-x-auto p-1 ${NO_SCROLLBAR}`}>
            {photos.map((img, i) => (
              <li key={img.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`${img.caption} ${i + 1}`.trim()}
                  aria-current={i === index}
                  className={`block overflow-hidden rounded-xl border-2 transition-opacity ${
                    i === index ? "border-ink" : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <img src={img.path} alt="" loading="lazy" className="h-14 w-18 object-cover sm:h-16 sm:w-21" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <dialog
        ref={dialogRef}
        onClose={() => setFull(false)}
        onKeyDown={onKey}
        aria-label={t.gallery.title}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-ink p-0 text-white"
      >
        {full && (
          <figure
            className="flex h-full flex-col gap-3 p-4"
            onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              const from = touchX.current;
              touchX.current = null;
              if (from === null) return;
              const dx = e.changedTouches[0].clientX - from;
              if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1), true);
            }}
          >
            <div className="flex items-center justify-between">
              <span className="num text-sm">{position}</span>
              <button type="button" onClick={() => dialogRef.current?.close()} className={ARROW_BUTTON} aria-label={t.gallery.close}>
                <X size={20} aria-hidden />
              </button>
            </div>
            <img src={current.path} alt={current.caption} className="min-h-0 w-full flex-1 object-contain" />
            <div className="flex items-center justify-between gap-4">
              <button type="button" onClick={() => go(index - 1, true)} disabled={index === 0} className={ARROW_BUTTON} aria-label={t.gallery.prev}>
                <ChevronLeft size={20} aria-hidden />
              </button>
              <figcaption className="min-w-0 text-center">{current.caption}</figcaption>
              <button type="button" onClick={() => go(index + 1, true)} disabled={index === count - 1} className={ARROW_BUTTON} aria-label={t.gallery.next}>
                <ChevronRight size={20} aria-hidden />
              </button>
            </div>
          </figure>
        )}
      </dialog>
    </section>
  );
}
