import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { verifySession } from "@/src/lib/auth/session";
import { getBookings, getAllProperties } from "@/src/lib/db/queries";
import { getAdminProperty } from "@/src/lib/admin/current";
import { AdminNav } from "@/src/components/admin/AdminNav";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Jafri's Admin" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await verifySession();
  if (!session) redirect("/admin/login");
  const current = await getAdminProperty();
  const stays = getAllProperties().map((s) => ({
    id: s.property.id,
    name: s.property.shortName || s.property.name,
    slug: s.property.slug,
    pending: getBookings(s.property.id).filter((b) => b.status === "pending").length,
  }));

  return (
    <div className="flex min-h-screen flex-col bg-paper md:flex-row">
      <AdminNav username={session.username} stays={stays} currentId={current.property.id} />
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 md:py-10 lg:px-12">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
