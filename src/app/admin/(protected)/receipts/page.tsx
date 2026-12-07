import Link from "next/link";
import { FilePlus } from "lucide-react";
import { getAdminProperty } from "@/src/lib/admin/current";
import { getBookings } from "@/src/lib/db/bookings";
import { btn, PageHeader } from "@/src/components/admin/ui/primitives";
import { ReceiptList } from "@/src/components/admin/receipts/ReceiptList";

export const metadata = { title: "Receipts" };

export default async function AdminReceipts() {
  const data = await getAdminProperty();
  const bookings = await getBookings(data.property.id);

  return (
    <div>
      <PageHeader
        title="Receipts"
        lead="Open a booking's receipt, then print it or save it as a PDF for the guest."
        action={
          <Link href="/admin/receipt/manual" className={btn.primary}>
            <FilePlus size={16} aria-hidden /> Manual receipt
          </Link>
        }
      />
      <ReceiptList bookings={bookings} />
    </div>
  );
}
