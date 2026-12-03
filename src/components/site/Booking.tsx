"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { DayPicker, type DayButtonProps } from "react-day-picker";
import { ms, enUS } from "react-day-picker/locale";
import { format } from "date-fns";
import { Minus, Plus, Check, Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useLocale } from "@/src/i18n/LocaleContext";
import type { Property, RateOverride } from "@/src/lib/db/schema";
import { addDays, iso, nightsBetween, quote, rateFor, type RateRules } from "@/src/lib/pricing";

type Result = { ok: boolean; ref?: string; error?: string; waUrl?: string };

const PriceCtx = createContext<RateRules | null>(null);

function PriceDayButton({ day, modifiers, children, ...props }: DayButtonProps) {
  const rules = useContext(PriceCtx)!;
  const { rate } = rateFor(rules, day.date);
  const showPrice = !modifiers.disabled && !modifiers.outside;
  const special = rate !== rules.baseRate;
  return (
    <button {...props}>
      <span className="flex flex-col items-center leading-none">
        <span className="num text-[15px]">{children}</span>
        {showPrice && (
          <span className={`day-price num mt-1 text-[11px] ${special ? "font-semibold text-accent-deep" : "text-ink-soft"}`}>
            {rate}
          </span>
        )}
      </span>
    </button>
  );
}

function useIsWide() {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 900px)");
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return wide;
}

const MAX_NIGHTS = 30;

export function Booking({
  property,
  rateOverrides,
  unavailableDates,
  homeHref,
  initialCheckIn,
}: {
  property: Property;
  rateOverrides: RateOverride[];
  unavailableDates: string[];
  homeHref: string;
  initialCheckIn?: Date;
}) {
  const { t, locale } = useLocale();
  const wide = useIsWide();
  const summaryRef = useRef<HTMLDivElement>(null);

  const [from, setFrom] = useState<Date | undefined>(initialCheckIn);
  const [to, setTo] = useState<Date | undefined>();
  const [guests, setGuests] = useState(4);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [taken, setTaken] = useState<string[]>(unavailableDates);

  const rules: RateRules = useMemo(
    () => ({ baseRate: property.baseRate, weekendRate: property.weekendRate, overrides: rateOverrides }),
    [property.baseRate, property.weekendRate, rateOverrides]
  );
  const takenSet = useMemo(() => new Set(taken), [taken]);
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const picking: "in" | "out" = from && !to ? "out" : "in";

  // Latest allowed check-out: the first taken night after check-in (you can leave that morning).
  const limit = useMemo(() => {
    if (!from) return null;
    for (let i = 1; i <= MAX_NIGHTS; i++) {
      const d = addDays(from, i);
      if (takenSet.has(iso(d))) return d;
    }
    return addDays(from, MAX_NIGHTS);
  }, [from, takenSet]);

  const isDisabled = (d: Date) => {
    if (d < today) return true;
    if (picking === "out" && from && limit) {
      if (d > from) return d > limit;
    }
    return takenSet.has(iso(d));
  };

  const onDayClick = (d: Date) => {
    setError(null);
    if (picking === "in" || !from || d <= from) {
      setFrom(d);
      setTo(undefined);
      return;
    }
    setTo(d);
    if (!wide) {
      requestAnimationFrame(() => summaryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  };

  const q = from && to ? quote(rules, from, to) : null;
  const nights = from && to ? nightsBetween(from, to) : 0;
  const uniform = q && q.nights.every((n) => n.rate === q.nights[0].rate);
  const dfLocale = locale === "bm" ? ms : enUS;
  const fmt = (d?: Date) => (d ? format(d, "EEE, d MMM", { locale: dfLocale }) : null);

  const clear = () => {
    setFrom(undefined);
    setTo(undefined);
    setError(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!from || !to) return setError(t.booking.datesRequired);
    if (!name.trim()) return setError(t.booking.nameRequired);
    if (!phone.trim()) return setError(t.booking.phoneRequired);

    // Open the tab now, inside the click, so browsers don't block it as a popup.
    const tab = window.open("", "_blank");
    setPending(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: property.slug,
          guestName: name.trim(),
          phone: phone.trim(),
          checkIn: iso(from),
          checkOut: iso(to),
          guests,
          notes: notes.trim(),
        }),
      });
      const data = (await res.json()) as Result;
      if (data.ok && data.waUrl) {
        if (tab) tab.location.href = data.waUrl;
        setResult(data);
        setTaken((prev) => [...prev, ...(q?.nights.map((n) => n.date) ?? [])]);
      } else {
        tab?.close();
        const key = (data.error ?? "server") as keyof typeof t.booking.errors;
        setError(t.booking.errors[key] ?? t.booking.errors.server);
      }
    } catch {
      tab?.close();
      setError(t.booking.errors.server);
    } finally {
      setPending(false);
    }
  };

  const reset = () => {
    setResult(null);
    clear();
    setNotes("");
  };

  const inputCls =
    "h-12 w-full rounded-xl border border-line bg-white px-4 text-base outline-none transition-colors placeholder:text-ink-soft/60 focus-visible:border-ink focus-visible:outline-none";

  return (
    <section className="pb-24 pt-6 md:pt-10">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Link href={homeHref} className="inline-flex items-center gap-2 text-sm text-ink-soft transition-colors hover:text-ink">
          <ArrowLeft size={16} aria-hidden /> {t.booking.back}
        </Link>
        <p className="mt-6 text-ink-soft">{property.shortName || property.name}</p>
        <h1 className="mt-1 font-display text-4xl tracking-[-0.02em] sm:text-5xl">{t.booking.title}</h1>
        <p className="mt-4 max-w-xl text-lg text-ink-soft">{t.booking.lead}</p>

        <div className="mt-12 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_23rem]">
          {/* calendar */}
          <div className="rounded-3xl border border-line bg-white p-4 sm:p-6">
            <div className="mb-4 flex min-h-8 items-center justify-between gap-4">
              <p className="text-sm text-ink-soft" aria-live="polite">
                {picking === "out" ? t.booking.pickOut : t.booking.pickHint}
              </p>
              {from && (
                <button onClick={clear} className="text-sm font-semibold underline underline-offset-4 hover:text-accent-deep">
                  {t.booking.clear}
                </button>
              )}
            </div>
            <PriceCtx.Provider value={rules}>
              <DayPicker
                locale={dfLocale}
                weekStartsOn={1}
                numberOfMonths={wide ? 2 : 1}
                startMonth={today}
                endMonth={addDays(today, 400)}
                onDayClick={onDayClick}
                disabled={isDisabled}
                modifiers={{
                  booked: (d) => takenSet.has(iso(d)) && d >= today,
                  selEdge: (d) => (!!from && iso(d) === iso(from)) || (!!to && iso(d) === iso(to)),
                  selMid: (d) => !!from && !!to && d > from && d < to,
                }}
                modifiersClassNames={{ booked: "rdp-booked", selEdge: "sel-edge", selMid: "sel-mid" }}
                components={{ DayButton: PriceDayButton }}
              />
            </PriceCtx.Provider>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-4 text-sm text-ink-soft">
              <span className="flex items-center gap-2">
                <span className="booked-swatch inline-block h-4 w-4 rounded border border-line" aria-hidden />
                {locale === "bm" ? "Sudah ditempah" : "Taken"}
              </span>
              <span className="flex items-center gap-2">
                <span className="num font-semibold text-accent-deep">RM</span>
                {locale === "bm" ? "Harga musim cuti / hujung minggu" : "Holiday or weekend price"}
              </span>
            </div>
          </div>

          {/* summary + details */}
          <div ref={summaryRef} className="scroll-mt-24 rounded-3xl bg-well p-5 sm:p-6 lg:sticky lg:top-24">
            {result?.ok ? (
              <div className="py-4 text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-go">
                  <Check size={26} strokeWidth={2.5} aria-hidden />
                </span>
                <h3 className="mt-5 font-display text-2xl">{t.booking.success}</h3>
                <p className="mt-2 text-ink-soft">{t.booking.successBody}</p>
                <p className="num mt-3 font-display text-3xl tracking-wide">{result.ref}</p>
                <a
                  href={result.waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 flex h-12 items-center justify-center rounded-full bg-ink font-semibold text-white"
                >
                  {t.booking.openWa}
                </a>
                <div className="mt-4 flex justify-center gap-5 text-sm font-semibold">
                  <button onClick={reset} className="underline underline-offset-4">{t.booking.another}</button>
                  <Link href={homeHref} className="underline underline-offset-4">{t.booking.back}</Link>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} noValidate>
                <div className="grid grid-cols-2 overflow-hidden rounded-2xl border border-line bg-white">
                  {[
                    { label: t.booking.checkIn, d: from, active: picking === "in" && !from },
                    { label: t.booking.checkOut, d: to, active: picking === "out" },
                  ].map((b, i) => (
                    <div
                      key={b.label}
                      className={`px-4 py-3 ${i === 1 ? "border-l border-line" : ""} ${b.active ? "bg-tint-soft" : ""}`}
                    >
                      <div className="text-sm text-ink-soft">{b.label}</div>
                      <div className={`mt-0.5 font-semibold ${b.d ? "" : "text-ink-soft/70"}`}>
                        {fmt(b.d) ?? (locale === "bm" ? "Pilih" : "Pick")}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between rounded-2xl border border-line bg-white px-4 py-2.5">
                  <span id="guests-label">{t.booking.guests}</span>
                  <div className="flex items-center gap-3" role="group" aria-labelledby="guests-label">
                    <button
                      type="button"
                      onClick={() => setGuests((g) => Math.max(1, g - 1))}
                      disabled={guests <= 1}
                      className="grid h-9 w-9 place-items-center rounded-full border border-line transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-55"
                      aria-label="-1"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="num w-6 text-center font-semibold" aria-live="polite">{guests}</span>
                    <button
                      type="button"
                      onClick={() => setGuests((g) => Math.min(20, g + 1))}
                      className="grid h-9 w-9 place-items-center rounded-full border border-line transition-colors hover:border-ink"
                      aria-label="+1"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>
                {guests > property.maxGuests && (
                  <p className="mt-2 text-sm text-accent-deep">{t.booking.guestWarning}</p>
                )}

                <dl className="num mt-5 space-y-2">
                  {q ? (
                    uniform ? (
                      <div className="flex justify-between">
                        <dt className="text-ink-soft">
                          RM{q.nights[0].rate} × {nights} {nights === 1 ? t.booking.night : t.booking.nights}
                        </dt>
                        <dd>RM{q.total}</dd>
                      </div>
                    ) : (
                      q.nights.map((n) => (
                        <div key={n.date} className="flex justify-between text-sm">
                          <dt className="text-ink-soft">{format(new Date(n.date + "T00:00"), "EEE d MMM", { locale: dfLocale })}</dt>
                          <dd>RM{n.rate}</dd>
                        </div>
                      ))
                    )
                  ) : (
                    <div className="flex justify-between">
                      <dt className="text-ink-soft">{t.booking.noDates}</dt>
                      <dd className="text-ink-soft">RM{property.baseRate} / {t.booking.night}</dd>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <dt className="text-ink-soft">{t.booking.deposit}</dt>
                    <dd>RM{property.deposit}</dd>
                  </div>
                  <div className="flex items-baseline justify-between border-t border-line pt-3">
                    <dt className="font-semibold">{t.booking.total}</dt>
                    <dd className="font-display text-3xl">RM{(q?.total ?? 0) + (q ? property.deposit : 0)}</dd>
                  </div>
                </dl>

                <div className="mt-5 space-y-3">
                  <div>
                    <label htmlFor="bk-name" className="mb-1.5 block text-sm">{t.booking.name}</label>
                    <input id="bk-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={inputCls} />
                  </div>
                  <div>
                    <label htmlFor="bk-phone" className="mb-1.5 block text-sm">{t.booking.phone}</label>
                    <input
                      id="bk-phone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="012 345 6789"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label htmlFor="bk-notes" className="mb-1.5 block text-sm">{t.booking.notes}</label>
                    <textarea
                      id="bk-notes"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={2}
                      placeholder={t.booking.notesPlaceholder}
                      className={`${inputCls} h-auto resize-none py-3`}
                    />
                  </div>
                </div>

                {error && (
                  <p role="alert" className="mt-4 rounded-xl bg-white px-4 py-3 text-sm text-danger">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={pending}
                  className="mt-5 flex h-13 w-full items-center justify-center gap-2 rounded-full bg-accent font-semibold text-ink transition-transform duration-200 ease-out hover:-translate-y-0.5 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-55"
                >
                  {pending && <Loader2 size={18} className="animate-spin" aria-hidden />}
                  {pending ? t.booking.submitting : t.booking.submit}
                </button>
                <p className="mt-3 text-center text-sm text-ink-soft">{t.booking.noPayNow}</p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
