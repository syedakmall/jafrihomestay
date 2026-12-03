"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { Sun, CalendarCheck, CalendarDays, Tag, House, Image as ImageIcon, LogOut, ExternalLink, ChevronsUpDown } from "lucide-react";
import { logoutAction } from "@/src/lib/auth/actions";
import { switchAdminProperty } from "@/src/lib/admin/actions";

const items = [
  { href: "/admin", label: "Today", icon: Sun },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
  { href: "/admin/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/admin/rates", label: "Prices", icon: Tag },
  { href: "/admin/content", label: "House info", icon: House },
  { href: "/admin/gallery", label: "Photos", icon: ImageIcon },
];

type Stay = { id: number; name: string; slug: string; pending: number };

export function AdminNav({ username, stays, currentId }: { username: string; stays: Stay[]; currentId: number }) {
  const pathname = usePathname();
  const router = useRouter();
  const [switching, start] = useTransition();
  const current = stays.find((s) => s.id === currentId) ?? stays[0];
  const pending = current?.pending ?? 0;
  const otherPending = stays.filter((s) => s.id !== currentId).reduce((n, s) => n + s.pending, 0);

  return (
    <aside className="sticky top-0 z-40 border-b border-line bg-well md:h-screen md:w-60 md:shrink-0 md:border-r md:border-b-0">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between px-5 pt-4 md:block md:px-6 md:pt-7">
          <Link href="/admin" className="font-display text-xl">
            Jafri&rsquo;s <span className="font-sans text-sm text-ink-soft">admin</span>
          </Link>
          <p className="hidden text-sm text-ink-soft md:mt-1 md:block">Signed in as {username}</p>
          <form action={logoutAction} className="md:hidden">
            <button type="submit" className="text-sm text-ink-soft underline underline-offset-4">Log out</button>
          </form>
        </div>

        {stays.length > 1 && (
          <div className="px-4 pt-3 md:px-3 md:pt-5">
            <label htmlFor="stay-switch" className="sr-only">Managing</label>
            <div className={`relative ${switching ? "opacity-55" : ""}`}>
              <select
                id="stay-switch"
                value={currentId}
                disabled={switching}
                onChange={(e) =>
                  start(async () => {
                    await switchAdminProperty(Number(e.target.value));
                    router.refresh();
                  })
                }
                className="h-11 w-full appearance-none rounded-2xl border border-line bg-white pr-9 pl-4 text-sm font-semibold"
              >
                {stays.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}{s.pending ? ` (${s.pending} waiting)` : ""}
                  </option>
                ))}
              </select>
              <ChevronsUpDown size={16} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-ink-soft" aria-hidden />
            </div>
            {otherPending > 0 && (
              <p className="mt-1.5 px-1 text-xs text-accent-deep">{otherPending} waiting at your other stay</p>
            )}
          </div>
        )}

        <nav className="flex gap-1 overflow-x-auto px-3 py-3 md:mt-3 md:flex-col md:overflow-visible md:px-3" aria-label="Admin">
          {items.map((item) => {
            const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex h-10 shrink-0 items-center gap-3 rounded-full px-4 text-sm transition-colors ${
                  active ? "bg-ink font-semibold text-white" : "text-ink-soft hover:bg-well-deep hover:text-ink"
                }`}
              >
                <item.icon size={17} strokeWidth={1.9} aria-hidden />
                {item.label}
                {item.href === "/admin/bookings" && pending > 0 && (
                  <span className="num ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-tint px-1.5 text-xs font-semibold text-ink">
                    {pending}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto hidden space-y-1 border-t border-line px-3 py-4 md:block">
          <Link href={current ? `/${current.slug}` : "/"} target="_blank" className="flex h-10 items-center gap-3 rounded-full px-4 text-sm text-ink-soft hover:bg-well-deep hover:text-ink">
            <ExternalLink size={17} strokeWidth={1.9} aria-hidden /> View this stay
          </Link>
          <form action={logoutAction}>
            <button type="submit" className="flex h-10 w-full items-center gap-3 rounded-full px-4 text-sm text-ink-soft hover:bg-well-deep hover:text-ink">
              <LogOut size={17} strokeWidth={1.9} aria-hidden /> Log out
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
