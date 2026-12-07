import Link from "next/link";
import { FileText, MessageCircle } from "lucide-react";
import type { Booking } from "@/src/lib/db/schema";
import { shortDate } from "@/src/lib/dates";
import { waLink } from "@/src/lib/wa";
import { btn, Panel, StatusPill } from "@/src/components/admin/ui/primitives";

export function ReceiptList({ bookings }: { bookings: Booking[] }) {
  return (
    <Panel title="Bookings">
      {bookings.length === 0 ? (
        <p className="text-sm text-ink-soft">No bookings yet. Receipts show up here once guests book.</p>
      ) : (
        <ul className="divide-y divide-line">
          {bookings.map((b) => (
            <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 font-semibold">
                  {b.guestName}
                  <span className="num text-sm font-normal text-ink-soft">{b.ref}</span>
                  <StatusPill status={b.status} />
                </p>
                <p className="num text-sm text-ink-soft">
                  {shortDate(b.checkIn, false)} to {shortDate(b.checkOut, false)}, RM{b.total}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Link href={`/admin/receipt/${b.id}`} target="_blank" className={btn.secondary}>
                  <FileText size={16} aria-hidden /> Receipt
                </Link>
                {b.phone && (
                  <a
                    href={waLink(b.phone, `Salam ${b.guestName}! Resit tempahan ${b.ref} (${b.checkIn} hingga ${b.checkOut}).`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={btn.ghost}
                  >
                    <MessageCircle size={16} aria-hidden /> WhatsApp
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
