"use client";

import { Minus, Plus } from "lucide-react";
import { useLocale } from "@/src/i18n/LocaleProvider";
import { MAX_GUESTS } from "@/src/lib/bookings";

const STEP_BUTTON =
  "grid h-9 w-9 place-items-center rounded-full border border-line transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-55";

export function GuestStepper({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  const { t } = useLocale();

  return (
    <div className="mt-4 flex items-center justify-between rounded-2xl border border-line bg-white px-4 py-2.5">
      <span id="guests-label">{t.booking.guests}</span>
      <div className="flex items-center gap-3" role="group" aria-labelledby="guests-label">
        <button type="button" onClick={() => onChange(Math.max(1, value - 1))} disabled={value <= 1} className={STEP_BUTTON} aria-label={t.booking.fewerGuests}>
          <Minus size={16} />
        </button>
        <span className="num w-6 text-center font-semibold" aria-live="polite">{value}</span>
        <button type="button" onClick={() => onChange(Math.min(MAX_GUESTS, value + 1))} className={STEP_BUTTON} aria-label={t.booking.moreGuests}>
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
}
