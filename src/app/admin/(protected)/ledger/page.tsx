import { getAdminProperty } from "@/src/lib/admin/current";
import { getBookings } from "@/src/lib/db/bookings";
import type { Booking } from "@/src/lib/db/schema";
import { nightsBetween } from "@/src/lib/dates";
import { stayName } from "@/src/lib/property";
import { LedgerTable, type LedgerMonth } from "@/src/components/admin/ledger/LedgerTable";
import { PrintButton } from "@/src/components/admin/ui/PrintButton";

export const metadata = { title: "Ledger book" };

const MONTHS_BM = ["JANUARI", "FEBRUARI", "MAC", "APRIL", "MEI", "JUN", "JULAI", "OGOS", "SEPTEMBER", "OKTOBER", "NOVEMBER", "DISEMBER"];

const YEAR_LINK = "inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white font-semibold transition-colors hover:border-ink";

function groupByMonth(rows: Booking[]): LedgerMonth[] {
  const months = new Map<number, Booking[]>();
  for (const booking of rows) {
    const month = Number(booking.checkIn.slice(5, 7)) - 1;
    months.set(month, [...(months.get(month) ?? []), booking]);
  }
  return [...months.entries()].sort(([a], [b]) => a - b).map(([month, list]) => ({ monthLabel: MONTHS_BM[month], rows: list }));
}

export default async function AdminLedger({ searchParams }: { searchParams: Promise<{ year?: string }> }) {
  const [{ year }, data] = await Promise.all([searchParams, getAdminProperty()]);
  const y = Number(year) || new Date().getFullYear();

  const stayed = (await getBookings(data.property.id))
    .filter((b) => b.status === "completed" && b.checkIn.startsWith(String(y)))
    .sort((a, b) => a.checkIn.localeCompare(b.checkIn));

  return (
    <div className="print-full">
      <div className="no-print mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl tracking-[-0.02em] sm:text-4xl">Ledger book</h1>
          <p className="mt-1.5 text-ink-soft">
            Buku rekod {stayName(data.property)} {y}. Only stayed bookings are listed.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a href={`/admin/ledger?year=${y - 1}`} aria-label="Previous year" className={YEAR_LINK}>
            &lsaquo;
          </a>
          <span className="num inline-flex h-10 min-w-14 items-center justify-center rounded-full bg-ink px-3 font-semibold text-white">{y}</span>
          <a href={`/admin/ledger?year=${y + 1}`} aria-label="Next year" className={YEAR_LINK}>
            &rsaquo;
          </a>
          <PrintButton />
        </div>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-line bg-white print:overflow-visible print:rounded-none print:border-0">
        <LedgerTable
          title={data.property.name}
          address={data.property.address}
          months={groupByMonth(stayed)}
          totalNights={stayed.reduce((sum, b) => sum + nightsBetween(b.checkIn, b.checkOut), 0)}
          totalRM={stayed.reduce((sum, b) => sum + b.total, 0)}
          year={y}
        />
      </div>
    </div>
  );
}
