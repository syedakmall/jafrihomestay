"use client";

import { useState, useTransition } from "react";
import { X } from "lucide-react";
import { createManualBooking, type ManualBookingInput } from "@/src/lib/admin/actions/bookings";
import { MAX_GUESTS } from "@/src/lib/bookings";
import { quote, type RateRules } from "@/src/lib/pricing";
import { useModal } from "@/src/hooks/useModal";
import { Field, Notice, Segmented, btn, inputCls } from "../ui/primitives";

type Draft = Omit<ManualBookingInput, "propertyId" | "total"> & { channel: "website" | "agoda" };

const EMPTY: Draft = { guestName: "", phone: "", checkIn: "", checkOut: "", guests: 4, notes: "", status: "confirmed", channel: "website" };

export function NewBookingDialog({ propertyId, rules, onClose }: { propertyId: number; rules: RateRules; onClose: () => void }) {
  const { dialogProps, close } = useModal(onClose);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [totalOverride, setTotalOverride] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, start] = useTransition();

  const calendarPrice = draft.checkIn && draft.checkOut && draft.checkIn < draft.checkOut ? quote(rules, draft.checkIn, draft.checkOut).total : 0;
  const total = totalOverride === "" ? calendarPrice : Number(totalOverride);
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const res = await createManualBooking({ propertyId, ...draft, total });
      if (res.ok) close();
      else setError(res.error ?? "Couldn't save.");
    });
  };

  return (
    <dialog {...dialogProps} className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-3xl bg-paper p-0 text-ink" aria-labelledby="new-title">
      <form onSubmit={save} className="p-6">
        <div className="flex items-start justify-between">
          <h2 id="new-title" className="font-display text-2xl">Add a booking</h2>
          <button type="button" onClick={close} className={btn.ghost} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <Segmented
          name="nb-channel"
          legend="Channel"
          value={draft.channel}
          options={[
            { value: "website", label: "Walk-in" },
            { value: "agoda", label: "Agoda" },
          ]}
          onChange={(channel) => set("channel", channel)}
        />

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Guest name" htmlFor="nb-name" hint={draft.channel !== "website" ? "Optional if not known yet" : undefined}>
            <input id="nb-name" value={draft.guestName} onChange={(e) => set("guestName", e.target.value)} className={inputCls} />
          </Field>
          <Field label="Phone" htmlFor="nb-phone">
            <input id="nb-phone" inputMode="tel" value={draft.phone} onChange={(e) => set("phone", e.target.value)} className={inputCls} />
          </Field>
          <Field label="Check-in" htmlFor="nb-in">
            <input id="nb-in" type="date" required value={draft.checkIn} onChange={(e) => set("checkIn", e.target.value)} className={inputCls} />
          </Field>
          <Field label="Check-out" htmlFor="nb-out">
            <input id="nb-out" type="date" required min={draft.checkIn || undefined} value={draft.checkOut} onChange={(e) => set("checkOut", e.target.value)} className={inputCls} />
          </Field>
          <Field label="Guests" htmlFor="nb-guests">
            <input id="nb-guests" type="number" min={1} max={MAX_GUESTS} value={draft.guests} onChange={(e) => set("guests", Number(e.target.value))} className={inputCls} />
          </Field>
          <Field label="Total (RM)" htmlFor="nb-total" hint={calendarPrice ? `Calendar price is RM${calendarPrice}` : "Pick dates to see the price"}>
            <input
              id="nb-total"
              type="number"
              min={0}
              value={totalOverride === "" ? calendarPrice || "" : totalOverride}
              onChange={(e) => setTotalOverride(e.target.value)}
              className={inputCls}
            />
          </Field>
        </div>

        <div className="mt-4">
          <Field label="Notes" htmlFor="nb-notes">
            <input id="nb-notes" value={draft.notes} onChange={(e) => set("notes", e.target.value)} className={inputCls} placeholder="e.g. paid deposit by bank transfer" />
          </Field>
        </div>

        <Segmented
          name="nb-status"
          legend="Status"
          value={draft.status}
          options={[
            { value: "confirmed", label: "Confirmed" },
            { value: "pending", label: "Waiting" },
          ]}
          onChange={(status) => set("status", status)}
        />

        <Notice message={error && { kind: "err", text: error }} className="mt-4 rounded-xl" />

        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={close} className={btn.secondary}>Cancel</button>
          <button type="submit" disabled={busy} className={btn.primary}>Save booking</button>
        </div>
      </form>
    </dialog>
  );
}
