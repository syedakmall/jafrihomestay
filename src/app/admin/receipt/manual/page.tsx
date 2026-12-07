import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import { verifySession } from "@/src/lib/auth/session";
import { getAdminProperty } from "@/src/lib/admin/current";
import { manualReceipt, type ManualReceiptQuery } from "@/src/lib/receipts";
import { Notice, PageHeader } from "@/src/components/admin/ui/primitives";
import { PrintButton } from "@/src/components/admin/ui/PrintButton";
import { ManualReceiptForm } from "@/src/components/admin/receipts/ManualReceiptForm";
import { ReceiptDocument } from "@/src/components/admin/receipts/ReceiptDocument";

export const metadata: Metadata = { title: "Manual receipt", robots: { index: false, follow: false } };

export default async function ManualReceipt({ searchParams }: { searchParams: Promise<ManualReceiptQuery> }) {
  await connection();
  if (!(await verifySession())) redirect("/admin/login");

  const [q, data] = await Promise.all([searchParams, getAdminProperty()]);
  const result = manualReceipt(q);
  const receipt = result && !("error" in result) ? result : null;

  return (
    <div className="receipt-page min-h-screen bg-paper px-4 py-8 sm:py-12 print:bg-white print:p-0">
      <div className="no-print mx-auto mb-6 max-w-2xl">
        <Link href="/admin/receipts" className="inline-flex items-center gap-2 text-sm font-semibold text-ink-soft hover:text-ink">
          <ArrowLeft size={16} aria-hidden /> Receipts
        </Link>
      </div>

      <div className="no-print mx-auto max-w-2xl rounded-3xl border border-line bg-white p-6 sm:p-8">
        <PageHeader title="Manual receipt" lead="For charges outside a booking, like extra nights, damage or a lost key." />
        <ManualReceiptForm values={q} primary={!receipt} />
      </div>

      {result && "error" in result && <Notice message={{ kind: "err", text: result.error }} className="no-print mx-auto mt-8 max-w-2xl" />}

      {receipt && (
        <>
          <div className="no-print mx-auto mt-8 mb-4 flex max-w-2xl justify-end">
            <PrintButton label="Print or save as PDF" />
          </div>
          <ReceiptDocument
            stay={{ name: data.property.name, address: data.property.address, phone: data.contacts[0]?.phone ?? "" }}
            receiptRef={receipt.ref}
            guest={{ name: receipt.guest, phone: receipt.phone }}
            side={{ title: "Catatan", text: receipt.note }}
            rows={receipt.rows}
            total={receipt.total}
            notes={["Terima kasih kerana menginap bersama kami."]}
          />
        </>
      )}
    </div>
  );
}
