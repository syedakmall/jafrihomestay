"use client";

import { useRef, useState } from "react";
import { format } from "date-fns";
import { enUS, ms } from "react-day-picker/locale";
import { Loader2 } from "lucide-react";
import { useLocale } from "@/src/i18n/LocaleProvider";
import { useMediaQuery } from "@/src/hooks/useMediaQuery";
import type { Property, RateOverride } from "@/src/lib/db/schema";
import { toISODate } from "@/src/lib/dates";
import { quote, rulesFor } from "@/src/lib/pricing";
import { stayName } from "@/src/lib/property";
import { BackLink, primaryButton } from "../shared/ui";
import { AvailabilityCalendar } from "./AvailabilityCalendar";
import { BookingSuccess } from "./BookingSuccess";
import { GuestStepper } from "./GuestStepper";
import { PriceSummary } from "./PriceSummary";
import { useStayDates } from "./useStayDates";

type BookingResponse = { ok: boolean; ref?: string; error?: string; waUrl?: string };

const INPUT =
  "h-12 w-full rounded-xl border border-line bg-white px-4 text-base outline-none transition-colors placeholder:text-ink-soft/70 focus-visible:border-ink focus-visible:outline-none";

type BookingProps = {
  property: Property;
  rateOverrides: RateOverride[];
  unavailableDates: string[];
  homeHref: string;
  initialCheckIn?: Date;
};

export function Booking({ property, rateOverrides, unavailableDates, homeHref, initialCheckIn }: BookingProps) {
  const { t, locale } = useLocale();
  const wide = useMediaQuery("(min-width: 900px)");
  const summaryRef = useRef<HTMLDivElement>(null);
  const dates = useStayDates(unavailableDates, initialCheckIn);

  const [guests, setGuests] = useState(4);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<BookingResponse | null>(null);

  const rules = rulesFor(property, rateOverrides);
  const checkIn = dates.from ? toISODate(dates.from) : null;
  const checkOut = dates.to ? toISODate(dates.to) : null;
  const price = checkIn && checkOut ? quote(rules, checkIn, checkOut) : null;
  const dateLabel = (date?: Date) => (date ? format(date, "EEE, d MMM", { locale: locale === "bm" ? ms : enUS }) : null);

  const selectDay = (day: Date) => {
    setError(null);
    if (dates.select(day) === "out" && !wide) {
      requestAnimationFrame(() => summaryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  };

  const clearDates = () => {
    dates.clear();
    setError(null);
  };

  const startOver = () => {
    setResult(null);
    clearDates();
    setNotes("");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!checkIn || !checkOut) return setError(t.booking.datesRequired);
    if (!name.trim()) return setError(t.booking.nameRequired);
    if (!phone.trim()) return setError(t.booking.phoneRequired);

    const whatsappTab = window.open("", "_blank");
    setPending(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: property.slug, guestName: name.trim(), phone: phone.trim(), checkIn, checkOut, guests, notes: notes.trim() }),
      });
      const data = (await res.json()) as BookingResponse;
      if (data.ok && data.waUrl) {
        if (whatsappTab) whatsappTab.location.href = data.waUrl;
        setResult(data);
        dates.hold(price?.nights.map((n) => n.date) ?? []);
      } else {
        whatsappTab?.close();
        const key = (data.error ?? "server") as keyof typeof t.booking.errors;
        setError(t.booking.errors[key] ?? t.booking.errors.server);
      }
    } catch {
      whatsappTab?.close();
      setError(t.booking.errors.server);
    } finally {
      setPending(false);
    }
  };

  const dateBoxes = [
    { label: t.booking.checkIn, date: dates.from, active: dates.picking === "in" && !dates.from },
    { label: t.booking.checkOut, date: dates.to, active: dates.picking === "out" },
  ];

  return (
    <section className="pt-6 pb-24 md:pt-10">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <BackLink href={homeHref}>{t.booking.back}</BackLink>
        <p className="mt-6 text-ink-soft">{stayName(property)}</p>
        <h1 className="mt-1 font-display text-4xl tracking-[-0.02em] sm:text-5xl">{t.booking.title}</h1>
        <p className="mt-4 max-w-xl text-lg text-ink-soft">{t.booking.lead}</p>

        <div className="mt-12 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_23rem]">
          <AvailabilityCalendar
            rules={rules}
            from={dates.from}
            to={dates.to}
            today={dates.today}
            picking={dates.picking}
            isDisabled={dates.isDisabled}
            isTaken={dates.isTaken}
            onSelect={selectDay}
            onClear={clearDates}
          />

          <div ref={summaryRef} className="scroll-mt-24 rounded-3xl bg-well p-5 sm:p-6 lg:sticky lg:top-24">
            {result?.ok && result.ref && result.waUrl ? (
              <BookingSuccess reference={result.ref} waUrl={result.waUrl} homeHref={homeHref} onAnother={startOver} />
            ) : (
              <form onSubmit={submit} noValidate>
                <div className="grid grid-cols-2 overflow-hidden rounded-2xl border border-line bg-white">
                  {dateBoxes.map((box, i) => (
                    <div key={box.label} className={`px-4 py-3 ${i === 1 ? "border-l border-line" : ""} ${box.active ? "bg-tint-soft" : ""}`}>
                      <div className="text-sm text-ink-soft">{box.label}</div>
                      <div className={`mt-0.5 font-semibold ${box.date ? "" : "text-ink-soft/70"}`}>{dateLabel(box.date) ?? t.booking.pick}</div>
                    </div>
                  ))}
                </div>

                <GuestStepper value={guests} onChange={setGuests} />
                {guests > property.maxGuests && <p className="mt-2 text-sm text-accent-deep">{t.booking.guestWarning}</p>}

                <PriceSummary price={price} baseRate={property.baseRate} deposit={property.deposit} />

                <div className="mt-5 space-y-3">
                  <div>
                    <label htmlFor="bk-name" className="mb-1.5 block text-sm">{t.booking.name}</label>
                    <input id="bk-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={INPUT} />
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
                      className={INPUT}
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
                      className={`${INPUT} h-auto resize-none py-3`}
                    />
                  </div>
                </div>

                {error && (
                  <p role="alert" className="mt-4 rounded-xl bg-white px-4 py-3 text-sm text-danger">
                    {error}
                  </p>
                )}

                <button type="submit" disabled={pending} className={`${primaryButton} mt-5 h-13 w-full gap-2 disabled:cursor-not-allowed disabled:opacity-55`}>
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
