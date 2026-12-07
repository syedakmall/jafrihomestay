import { malayDate, todayISO } from "@/src/lib/dates";
import type { ReceiptRow } from "@/src/lib/receipts";

type ReceiptDocumentProps = {
  stay: { name: string; address: string; phone: string };
  receiptRef: string;
  guest: { name: string; phone: string };
  side: { title: string; text: string; sub?: string };
  rows: ReceiptRow[];
  total: string;
  notes: string[];
  className?: string;
};

export function ReceiptDocument({ stay, receiptRef, guest, side, rows, total, notes, className = "" }: ReceiptDocumentProps) {
  return (
    <article
      className={`mx-auto max-w-2xl rounded-3xl border border-line bg-white p-6 sm:p-10 print:max-w-none print:rounded-none print:border-0 print:p-0 ${className}`}
    >
      <header className="flex flex-wrap items-start justify-between gap-6 border-b border-line pb-6">
        <div className="min-w-0">
          <p className="font-display text-2xl tracking-[-0.01em]">{stay.name}</p>
          {stay.address && <p className="mt-1 max-w-sm text-sm text-ink-soft">{stay.address}</p>}
          {stay.phone && <p className="num mt-1 text-sm text-ink-soft">{stay.phone}</p>}
        </div>
        <div className="text-left sm:text-right">
          <h1 className="font-display text-3xl">Resit</h1>
          <p className="num mt-1 text-sm text-ink-soft">No. {receiptRef}</p>
          <p className="num text-sm text-ink-soft">Tarikh {malayDate(todayISO())}</p>
        </div>
      </header>

      <section className="grid gap-6 border-b border-line py-6 sm:grid-cols-2">
        <div>
          <h2 className="text-sm text-ink-soft">Diterima daripada</h2>
          <p className="mt-1 font-semibold">{guest.name}</p>
          {guest.phone && <p className="num text-sm">{guest.phone}</p>}
        </div>
        <div className="sm:text-right">
          <h2 className="text-sm text-ink-soft">{side.title}</h2>
          <p className="mt-1">{side.text}</p>
          {side.sub && <p className="text-sm text-ink-soft">{side.sub}</p>}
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
          {rows.map((row) => (
            <tr key={row.item} className="border-b border-line align-top">
              <td className="py-3 pr-4">
                {row.item}
                <span className="block text-sm text-ink-soft sm:hidden">{row.detail}</span>
              </td>
              <td className="hidden py-3 pr-4 text-ink-soft sm:table-cell">{row.detail}</td>
              <td className="num py-3 text-right whitespace-nowrap">{row.amount}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colSpan={2} className="hidden pt-5 font-display text-xl sm:table-cell">Jumlah</th>
            <th scope="row" className="pt-5 font-display text-xl sm:hidden">Jumlah</th>
            <td className="num pt-5 text-right font-display text-2xl whitespace-nowrap">{total}</td>
          </tr>
        </tfoot>
      </table>

      {notes.map((note, i) => (
        <p key={note} className={`${i === 0 ? "mt-8" : "mt-3"} text-sm text-ink-soft`}>
          {note}
        </p>
      ))}
    </article>
  );
}
