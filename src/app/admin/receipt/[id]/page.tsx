import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import { verifySession } from "@/src/lib/auth/session";
import { getBookingById } from "@/src/lib/db/bookings";
import { getPropertyById } from "@/src/lib/db/properties";
import { malayDate, nightsBetween, todayISO } from "@/src/lib/dates";
import { PrintButton } from "@/src/components/admin/ui/PrintButton";

export const metadata: Metadata = { title: "Receipt", robots: { index: false, follow: false } };

const STATUS_BM: Record<string, string> = {
  pending: "Menunggu pengesahan",
  confirmed: "Disahkan",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};
const channelLabel = (channel: string) => (channel === "agoda" ? "Agoda" : "Walk-in");

const money = (amount: number) => `RM${amount.toFixed(2)}`;

export default async function BookingReceipt({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  if (!(await verifySession())) redirect("/admin/login");

  const { id } = await params;
  const booking = await getBookingById(Number(id));
  if (!booking) notFound();
  const data = await getPropertyById(booking.propertyId);
  if (!data) notFound();

  const p = data.property;
  const phone = data.contacts[0]?.phone ?? "";
  const n = nightsBetween(booking.checkIn, booking.checkOut);
  const depositIn = booking.depositPaid && booking.deposit > 0;
  const grand = booking.total + (depositIn && !booking.depositRefunded ? booking.deposit : 0);

  const rows: [string, string, string][] = [
    [`Penginapan, ${n} malam`, `${malayDate(booking.checkIn)} hingga ${malayDate(booking.checkOut)}`, money(booking.total)],
  ];
  if (depositIn) {
    rows.push(["Deposit", `Dibayar${booking.depositPaidAt ? ` ${malayDate(booking.depositPaidAt)}` : ""}`, money(booking.deposit)]);
    if (booking.depositRefunded) rows.push(["Deposit dipulangkan", "Selepas check-out", `-${money(booking.deposit)}`]);
  }

  return (
    <div className="receipt-page min-h-screen bg-paper px-4 py-8 sm:py-12 print:bg-white print:p-0">
      <div className="no-print mx-auto mb-6 flex max-w-2xl items-center justify-between gap-4">
        <Link href="/admin/bookings" className="inline-flex items-center gap-2 text-sm font-semibold text-ink-soft hover:text-ink">
          <ArrowLeft size={16} aria-hidden /> Bookings
        </Link>
        <PrintButton label="Print or save as PDF" />
      </div>

      <article className="mx-auto max-w-2xl rounded-3xl border border-line bg-white p-6 sm:p-10 print:max-w-none print:rounded-none print:border-0 print:p-0">
        <header className="flex flex-wrap items-start justify-between gap-6 border-b border-line pb-6">
          <div className="min-w-0">
            <p className="font-display text-2xl tracking-[-0.01em]">{p.name}</p>
            {p.address && <p className="mt-1 max-w-sm text-sm text-ink-soft">{p.address}</p>}
            {phone && <p className="num mt-1 text-sm text-ink-soft">{phone}</p>}
          </div>
          <div className="text-left sm:text-right">
            <h1 className="font-display text-3xl">Resit</h1>
            <p className="num mt-1 text-sm text-ink-soft">No. {booking.ref}</p>
            <p className="num text-sm text-ink-soft">Tarikh {malayDate(todayISO())}</p>
          </div>
        </header>

        <section className="grid gap-6 border-b border-line py-6 sm:grid-cols-2">
          <div>
            <h2 className="text-sm text-ink-soft">Diterima daripada</h2>
            <p className="mt-1 font-semibold">{booking.guestName}</p>
            {booking.phone && <p className="num text-sm">{booking.phone}</p>}
          </div>
          <div className="sm:text-right">
            <h2 className="text-sm text-ink-soft">Tempahan</h2>
            <p className="mt-1">{STATUS_BM[booking.status] ?? booking.status}</p>
            <p className="text-sm text-ink-soft">
              {channelLabel(booking.channel)}, {booking.guests} tetamu
            </p>
          </div>
        </section>

        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-line text-sm text-ink-soft">
              <th scope="col" className="py-3 font-normal">Perkara</th>
              <th scope="col" className="hidden py-3 font-normal sm:table-cell">Butiran</th>
              <th scope="col" className="py-3 text-right font-normal">Amaun</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([item, detail, amount]) => (
              <tr key={item} className="border-b border-line align-top">
                <td className="py-3 pr-4">
                  {item}
                  <span className="block text-sm text-ink-soft sm:hidden">{detail}</span>
                </td>
                <td className="hidden py-3 pr-4 text-ink-soft sm:table-cell">{detail}</td>
                <td className="num py-3 text-right whitespace-nowrap">{amount}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" colSpan={2} className="hidden pt-5 font-display text-xl sm:table-cell">Jumlah</th>
              <th scope="row" className="pt-5 font-display text-xl sm:hidden">Jumlah</th>
              <td className="num pt-5 text-right font-display text-2xl whitespace-nowrap">{money(grand)}</td>
            </tr>
          </tfoot>
        </table>

        {booking.deposit > 0 && !booking.depositRefunded && (
          <p className="mt-8 text-sm text-ink-soft">
            Deposit RM{booking.deposit} dipulangkan pada hari check-out jika tempat bersih dan tiada kerosakan atau kehilangan.
          </p>
        )}
        <p className="mt-3 text-sm text-ink-soft">Terima kasih kerana menginap bersama kami.</p>
      </article>
    </div>
  );
}
