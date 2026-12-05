"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, LogOut } from "lucide-react";
import { logoutAction } from "@/src/lib/auth/actions";
import { BOOKINGS_HREF, NAV_ITEMS, isActivePath } from "./navItems";
import { PhoneNav } from "./PhoneNav";
import { StaySwitcher, type AdminStay } from "./StaySwitcher";

export function AdminNav({ username, stays, currentId }: { username: string; stays: AdminStay[]; currentId: number }) {
  const pathname = usePathname();
  const current = stays.find((s) => s.id === currentId) ?? stays[0];
  const pending = current?.pending ?? 0;
  const stayLink = current ? `/${current.slug}` : "/";

  return (
    <aside className="border-b border-line bg-well md:sticky md:top-0 md:z-40 md:h-screen md:w-60 md:shrink-0 md:border-r md:border-b-0">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between px-4 pt-4 md:block md:px-6 md:pt-7">
          <Link href="/admin" className="font-display text-xl">
            Jafri&rsquo;s <span className="font-sans text-sm text-ink-soft">admin</span>
          </Link>
          <p className="hidden text-sm text-ink-soft md:mt-1 md:block">Signed in as {username}</p>
          <Link href={stayLink} target="_blank" className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm text-ink-soft hover:bg-well-deep md:hidden">
            <ExternalLink size={15} aria-hidden /> View stay
          </Link>
        </div>

        {stays.length > 1 && <StaySwitcher stays={stays} currentId={currentId} />}

        <nav className="mt-3 hidden flex-col gap-1 px-3 md:flex" aria-label="Admin">
          {NAV_ITEMS.map((item) => {
            const active = isActivePath(pathname, item.href);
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
                {item.href === BOOKINGS_HREF && pending > 0 && (
                  <span className="num ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-tint px-1.5 text-xs font-semibold text-ink">{pending}</span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto hidden space-y-1 border-t border-line px-3 py-4 md:block">
          <Link href={stayLink} target="_blank" className="flex h-10 items-center gap-3 rounded-full px-4 text-sm text-ink-soft hover:bg-well-deep hover:text-ink">
            <ExternalLink size={17} strokeWidth={1.9} aria-hidden /> View this stay
          </Link>
          <form action={logoutAction}>
            <button type="submit" className="flex h-10 w-full items-center gap-3 rounded-full px-4 text-sm text-ink-soft hover:bg-well-deep hover:text-ink">
              <LogOut size={17} strokeWidth={1.9} aria-hidden /> Log out
            </button>
          </form>
        </div>
      </div>

      <PhoneNav pending={pending} />
    </aside>
  );
}
