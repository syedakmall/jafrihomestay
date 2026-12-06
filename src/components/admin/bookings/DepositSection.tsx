"use client";

import { Receipt } from "lucide-react";
import type { Booking } from "@/src/lib/db/schema";
import { shortDate } from "@/src/lib/dates";
import { btn } from "../ui/primitives";

type DepositSectionProps = {
  booking: Booking;
  receipt: string;
  busy: boolean;
  onPaidChange: (paid: boolean) => void;
  onRefundedChange: (refunded: boolean) => void;
  onAttach: (file: File) => void;
  onRemove: () => void;
};

export function DepositSection({ booking, receipt, busy, onPaidChange, onRefundedChange, onAttach, onRemove }: DepositSectionProps) {
  return (
    <section className="space-y-3 rounded-2xl border border-line bg-white px-4 py-3" aria-label="Deposit">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold">Deposit, RM{booking.deposit}</h3>
          <p className="text-sm text-ink-soft">Guest banks in, sends the receipt on WhatsApp, attach it here.</p>
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={booking.depositPaid}
            disabled={busy}
            onChange={(e) => onPaidChange(e.target.checked)}
            className="h-5 w-5 accent-[var(--ink)]"
          />
          Paid{booking.depositPaidAt ? ` ${shortDate(booking.depositPaidAt, false)}` : ""}
        </label>
      </div>

      {receipt ? (
        <div className="flex items-center gap-3">
          <a href={receipt} target="_blank" rel="noopener noreferrer" className="shrink-0">
            <img src={receipt} alt="Deposit receipt" className="h-20 w-20 rounded-xl border border-line object-cover" />
          </a>
          <div className="min-w-0">
            <a href={receipt} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold underline underline-offset-4">
              View receipt
            </a>
            <button type="button" disabled={busy} onClick={onRemove} className="mt-1 block text-sm text-ink-soft underline underline-offset-4 disabled:opacity-55">
              Remove
            </button>
          </div>
        </div>
      ) : (
        <label className={`${btn.secondary} cursor-pointer`}>
          <Receipt size={16} aria-hidden /> Attach receipt
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            disabled={busy}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) onAttach(file);
            }}
          />
        </label>
      )}

      <label className={`flex items-center justify-between gap-4 text-sm ${booking.depositPaid ? "" : "opacity-55"}`}>
        <span>Deposit returned to guest</span>
        <input
          type="checkbox"
          checked={booking.depositRefunded}
          disabled={busy || !booking.depositPaid}
          onChange={(e) => onRefundedChange(e.target.checked)}
          className="h-5 w-5 accent-[var(--ink)]"
        />
      </label>
    </section>
  );
}
