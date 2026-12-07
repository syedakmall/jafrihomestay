import type { Booking } from "@/src/lib/db/schema";
import { nightsBetween } from "@/src/lib/dates";

const channelOf = (b: Booking) => (b.channel === "agoda" ? "Agoda" : "Walk in");

function dmy(iso: string) {
  const [, m, d] = iso.split("-");
  return `${d}/${m}`;
}

const HEAD_CELL = "border border-line px-2.5 py-2 text-left text-xs font-semibold whitespace-nowrap";
const CELL = "border border-line px-2.5 py-1.5 text-sm whitespace-nowrap";

export type LedgerMonth = { monthLabel: string; rows: Booking[] };

const HEADINGS = ["BULAN / TAHUN", "TARIKH", "BIL. HARI", "TEMPAHAN", "NAMA PENGINAP", "NO. TELEFON", "BAYARAN (RM)"];

type LedgerTableProps = { title: string; address: string; months: LedgerMonth[]; totalNights: number; totalRM: number; year: number };

export function LedgerTable({ title, address, months, totalNights, totalRM, year }: LedgerTableProps) {
  return (
    <table className="w-full border-collapse bg-white text-ink">
      <caption className="px-4 pt-5 pb-3 text-center print:pt-0">
        <p className="font-display text-xl font-semibold tracking-[-0.01em] sm:text-2xl">{title}</p>
        <p className="num mt-1 text-xs text-ink-soft sm:text-sm">
          {address}, buku rekod {year}
        </p>
      </caption>
      <thead>
        <tr className="bg-tint-soft">
          {HEADINGS.map((h) => (
            <th key={h} scope="col" className={HEAD_CELL}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {months.length === 0 && (
          <tr>
            <td colSpan={7} className="px-4 py-10 text-center text-ink-soft">
              Tiada penginap untuk tahun ini.
            </td>
          </tr>
        )}
        {months.map(({ monthLabel, rows }) =>
          rows.map((b, i) => (
            <tr key={b.id} className={i % 2 ? "bg-paper/60" : ""}>
              <td className={`${CELL} font-semibold`}>{i === 0 ? monthLabel : ""}</td>
              <td className={`${CELL} num`}>
                {dmy(b.checkIn)}-{dmy(b.checkOut)}/{String(year).slice(2)}
              </td>
              <td className={`${CELL} num text-center`}>{nightsBetween(b.checkIn, b.checkOut)}</td>
              <td className={CELL}>{channelOf(b)}</td>
              <td className={CELL}>{b.guestName}</td>
              <td className={`${CELL} num`}>{b.phone || ""}</td>
              <td className={`${CELL} num text-right`}>{b.total.toFixed(2)}</td>
            </tr>
          ))
        )}
      </tbody>
      <tfoot>
        <tr className="bg-tint font-semibold">
          <td className={`${CELL} text-left`} colSpan={2}>
            JUMLAH
          </td>
          <td className={`${CELL} num text-center`}>{totalNights}</td>
          <td className={CELL} colSpan={3}></td>
          <td className={`${CELL} num text-right`}>{totalRM.toFixed(2)}</td>
        </tr>
      </tfoot>
    </table>
  );
}
