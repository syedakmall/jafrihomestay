import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import { verifySession } from "@/src/lib/auth/session";
import { getBookingById } from "@/src/lib/db/bookings";
import { getPropertyById } from "@/src/lib/db/properties";
import { malayDate, nightsBetween } from "@/src/lib/dates";
import { money, stayDetail, type ReceiptRow } from "@/src/lib/receipts";
import { PrintButton } from "@/src/components/admin/ui/PrintButton";
import { ReceiptDocument } from "@/src/components/admin/receipts/ReceiptDocument";

export const metadata: Metadata = { title: "Receipt", robots: { index: false, follow: false } };

const STATUS_BM: Record<string, string> = {
  pending: "Menunggu pengesahan",
  confirmed: "Disahkan",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};
const channelLabel = (channel: string) => (channel === "agoda" ? "Agoda" : "Walk-in");

export default async function BookingReceipt({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  if (!(await verifySession())) redirect("/admin/login");

  const { id } = await params;
  const booking = await getBookingById(Number(id));
  if (!booking) notFound();
  const data = await getPropertyById(booking.propertyId);
  if (!data) notFound();

  const n = nightsBetween(booking.checkIn, booking.checkOut);
  const depositIn = booking.depositPaid && booking.deposit > 0;
  const grand = booking.total + (depositIn && !booking.depositRefunded ? booking.deposit : 0);

  const rows: ReceiptRow[] = [
    { item: `Penginapan, ${n} malam`, detail: stayDetail(booking.checkIn, booking.checkOut), amount: money(booking.total) },
  ];
  if (depositIn) {
    rows.push({ item: "Deposit", detail: `Dibayar${booking.depositPaidAt ? ` ${malayDate(booking.depositPaidAt)}` : ""}`, amount: money(booking.deposit) });
    if (booking.depositRefunded) rows.push({ item: "Deposit dipulangkan", detail: "Selepas check-out", amount: `-${money(booking.deposit)}` });
  }

  const notes = [
    ...(booking.deposit > 0 && !booking.depositRefunded
      ? [`Deposit RM${booking.deposit} dipulangkan pada hari check-out jika tempat bersih dan tiada kerosakan atau kehilangan.`]
      : []),
    "Terima kasih kerana menginap bersama kami.",
  ];

  return (
    <div className="receipt-page min-h-screen bg-paper px-4 py-8 sm:py-12 print:bg-white print:p-0">
      <div className="no-print mx-auto mb-6 flex max-w-2xl items-center justify-between gap-4">
        <Link href="/admin/receipts" className="inline-flex items-center gap-2 text-sm font-semibold text-ink-soft hover:text-ink">
          <ArrowLeft size={16} aria-hidden /> Receipts
        </Link>
        <PrintButton label="Print or save as PDF" />
      </div>

      <ReceiptDocument
        stay={{ name: data.property.name, address: data.property.address, phone: data.contacts[0]?.phone ?? "" }}
        receiptRef={booking.ref}
        guest={{ name: booking.guestName, phone: booking.phone }}
        side={{ title: "Tempahan", text: STATUS_BM[booking.status] ?? booking.status, sub: `${channelLabel(booking.channel)}, ${booking.guests} tetamu` }}
        rows={rows}
        total={money(grand)}
        notes={notes}
      />
    </div>
  );
}
