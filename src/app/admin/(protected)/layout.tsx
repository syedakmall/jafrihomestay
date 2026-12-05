import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { verifySession } from "@/src/lib/auth/session";
import { getAdminProperty } from "@/src/lib/admin/current";
import { getAllProperties } from "@/src/lib/db/properties";
import { getBookings } from "@/src/lib/db/bookings";
import { stayName } from "@/src/lib/property";
import { AdminNav } from "@/src/components/admin/shell/AdminNav";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Jafri's Admin" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await verifySession();
  if (!session) redirect("/admin/login");

  const [current, all] = await Promise.all([getAdminProperty(), getAllProperties()]);
  const stays = await Promise.all(
    all.map(async ({ property }) => ({
      id: property.id,
      name: stayName(property),
      slug: property.slug,
      pending: (await getBookings(property.id)).filter((b) => b.status === "pending").length,
    }))
  );

  return (
    <div className="flex min-h-screen flex-col bg-paper md:flex-row">
      <AdminNav username={session.username} stays={stays} currentId={current.property.id} />
      <main className="min-w-0 flex-1 px-4 pt-6 pb-28 sm:px-8 md:py-10 lg:px-12">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
