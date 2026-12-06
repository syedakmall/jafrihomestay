"use client";

import { useState, useTransition } from "react";
import { FileText, MessageCircle, Phone, X } from "lucide-react";
import type { Booking } from "@/src/lib/db/schema";
import {
  removeBookingReceipt,
  setBookingStatus,
  setDepositPaid,
  setDepositRefunded,
  updateBookingNotes,
  uploadBookingReceipt,
} from "@/src/lib/admin/actions/bookings";
import { isStalePending } from "@/src/lib/bookings";
import { nightsBetween, shortDate } from "@/src/lib/dates";
import { MAX_UPLOAD_BYTES } from "@/src/lib/uploadLimits";
import { waLink } from "@/src/lib/wa";
import { useModal } from "@/src/hooks/useModal";
import { Field, Notice, StatusPill, btn, textareaCls, type Message } from "../ui/primitives";
import { DepositSection } from "./DepositSection";

function depositLabel(b: Booking): string {
  const paid = b.depositPaid ? `, paid${b.depositPaidAt ? ` ${shortDate(b.depositPaidAt, false)}` : ""}` : "";
  return `RM${b.deposit}${paid}${b.depositRefunded ? " (returned)" : ""}`;
}

function StatusActions({ booking, busy, onStatus }: { booking: Booking; busy: boolean; onStatus: (status: string) => void }) {
  switch (booking.status) {
    case "pending":
      return (
        <>
          <button disabled={busy} onClick={() => onStatus("confirmed")} className={`${btn.primary} flex-1`}>Confirm booking</button>
          <button disabled={busy} onClick={() => onStatus("cancelled")} className={btn.danger}>Decline</button>
        </>
      );
    case "confirmed":
      return (
        <>
          <button disabled={busy} onClick={() => onStatus("completed")} className={`${btn.primary} flex-1`}>Mark as stayed</button>
          <button disabled={busy} onClick={() => onStatus("cancelled")} className={btn.danger}>Cancel booking</button>
        </>
      );
    default:
      return (
        <button disabled={busy} onClick={() => onStatus("pending")} className={`${btn.secondary} flex-1`}>
          Move back to waiting
        </button>
      );
  }
}

export function BookingDrawer({ booking: b, onClose }: { booking: Booking; onClose: () => void }) {
  const { dialogProps, close } = useModal(onClose);
  const [notes, setNotes] = useState(b.notes);
  const [receipt, setReceipt] = useState(b.receiptPath);
  const [busy, start] = useTransition();
  const [message, setMessage] = useState<Message | null>(null);

  const changeStatus = (status: string) =>
    start(async () => {
      const res = await setBookingStatus(b.id, status);
      setMessage(res.ok ? null : { kind: "err", text: "Can't confirm: those dates overlap another active booking." });
    });

  const attachReceipt = (file: File) => {
    if (!file.type.startsWith("image/")) return setMessage({ kind: "err", text: "Receipts must be an image (screenshot or photo)." });
    if (file.size > MAX_UPLOAD_BYTES) return setMessage({ kind: "err", text: "That image is over 8 MB." });
    start(async () => {
      const res = await uploadBookingReceipt(b.id, file);
      if (!res.ok) return setMessage({ kind: "err", text: "Couldn't save that image. Try again." });
      setReceipt(res.path);
      setMessage({ kind: "ok", text: "Receipt attached." });
    });
  };

  const removeReceipt = () =>
    start(async () => {
      if ((await removeBookingReceipt(b.id)).ok) setReceipt("");
    });

  const saveNotes = () =>
    start(async () => {
      await updateBookingNotes(b.id, notes);
      setMessage({ kind: "ok", text: "Notes saved." });
    });

  const details = [
    ["Nights", String(nightsBetween(b.checkIn, b.checkOut))],
    ["Guests", String(b.guests)],
    ["Stay total", `RM${b.total}`],
    ["Deposit", depositLabel(b)],
    ["Booked on", shortDate(b.createdAt.slice(0, 10))],
  ];

  return (
    <dialog {...dialogProps} className="mr-0 ml-auto h-dvh max-h-dvh w-full max-w-md bg-paper p-0 text-ink" aria-labelledby="drawer-title">
      <div className="flex h-full flex-col">
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
          <div>
            <p className="num text-sm text-ink-soft">{b.ref}</p>
            <h2 id="drawer-title" className="font-display text-2xl">{b.guestName}</h2>
            <div className="mt-2"><StatusPill status={b.status} /></div>
          </div>
          <button onClick={close} className={btn.ghost} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
          <div className="grid grid-cols-2 overflow-hidden rounded-2xl border border-line bg-white">
            <div className="px-4 py-3">
              <p className="text-sm text-ink-soft">Check-in</p>
              <p className="num font-semibold">{shortDate(b.checkIn)}</p>
            </div>
            <div className="border-l border-line px-4 py-3">
              <p className="text-sm text-ink-soft">Check-out</p>
              <p className="num font-semibold">{shortDate(b.checkOut)}</p>
            </div>
          </div>

          <dl className="num space-y-2">
            {details.map(([label, value]) => (
              <div key={label} className="flex justify-between">
                <dt className="text-ink-soft">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>

          <div className="flex gap-2">
            <a
              href={waLink(b.phone, `Salam ${b.guestName}! Tentang tempahan ${b.ref} (${b.checkIn} hingga ${b.checkOut}).`)}
              target="_blank"
              rel="noopener noreferrer"
              className={`${btn.secondary} flex-1`}
            >
              <MessageCircle size={16} aria-hidden /> WhatsApp
            </a>
            <a href={`tel:${b.phone}`} className={`${btn.secondary} flex-1`}>
              <Phone size={16} aria-hidden /> <span className="num">{b.phone}</span>
            </a>
          </div>

          <a href={`/admin/receipt/${b.id}`} target="_blank" rel="noopener" className={`${btn.secondary} w-full`}>
            <FileText size={16} aria-hidden /> Generate receipt
          </a>

          <DepositSection
            booking={b}
            receipt={receipt}
            busy={busy}
            onPaidChange={(paid) => start(async () => void (await setDepositPaid(b.id, paid)))}
            onRefundedChange={(refunded) => start(async () => void (await setDepositRefunded(b.id, refunded)))}
            onAttach={attachReceipt}
            onRemove={removeReceipt}
          />

          <div>
            <Field label="Notes (only you see these)" htmlFor="bk-notes">
              <textarea id="bk-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className={textareaCls} />
            </Field>
            {notes !== b.notes && (
              <button disabled={busy} onClick={saveNotes} className={`${btn.secondary} mt-2`}>
                Save notes
              </button>
            )}
          </div>

          <Notice message={message} className="rounded-xl" />
        </div>

        <div className="flex flex-wrap gap-2 border-t border-line px-6 py-4">
          {isStalePending(b) && (
            <p className="w-full text-sm text-accent-deep" role="note">
              No reply for over 24 hours and the dates are still blocked. Decline to free them.
            </p>
          )}
          <StatusActions booking={b} busy={busy} onStatus={changeStatus} />
        </div>
      </div>
    </dialog>
  );
}
