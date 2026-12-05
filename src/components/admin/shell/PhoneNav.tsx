"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Ellipsis, LogOut, X } from "lucide-react";
import { logoutAction } from "@/src/lib/auth/actions";
import { BOOKINGS_HREF, NAV_ITEMS, PHONE_TABS, isActivePath } from "./navItems";

export function PhoneNav({ pending }: { pending: number }) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const [shownPath, setShownPath] = useState(pathname);
  if (shownPath !== pathname) {
    setShownPath(pathname);
    setMoreOpen(false);
  }

  const tabs = NAV_ITEMS.slice(0, PHONE_TABS);
  const more = NAV_ITEMS.slice(PHONE_TABS);
  const moreActive = more.some((item) => isActivePath(pathname, item.href));

  return (
    <>
      {moreOpen && <div className="fixed inset-0 z-40 bg-ink/40 md:hidden" onClick={() => setMoreOpen(false)} aria-hidden />}
      <div className="fixed inset-x-0 bottom-0 z-50 md:hidden">
        {moreOpen && (
          <div id="admin-more" className="mx-3 mb-2 overflow-hidden rounded-3xl border border-line bg-white p-2 shadow-xl">
            {more.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex h-12 items-center gap-3 rounded-2xl px-4 ${active ? "bg-well font-semibold" : "hover:bg-paper"}`}
                >
                  <item.icon size={18} strokeWidth={1.9} aria-hidden /> {item.label}
                </Link>
              );
            })}
            <form action={logoutAction} className="mt-1 border-t border-line pt-1">
              <button type="submit" className="flex h-12 w-full items-center gap-3 rounded-2xl px-4 text-ink-soft hover:bg-paper">
                <LogOut size={18} strokeWidth={1.9} aria-hidden /> Log out
              </button>
            </form>
          </div>
        )}
        <nav aria-label="Admin" className="grid grid-cols-5 border-t border-line bg-well/95 px-1 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] backdrop-blur-md">
          {tabs.map((item) => {
            const active = isActivePath(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex h-14 flex-col items-center justify-center gap-1 rounded-2xl text-xs ${active ? "font-semibold text-ink" : "text-ink-soft"}`}
              >
                <span className={`grid h-7 w-12 place-items-center rounded-full transition-colors ${active ? "bg-ink text-white" : ""}`}>
                  <item.icon size={18} strokeWidth={1.9} aria-hidden />
                </span>
                {item.label}
                {item.href === BOOKINGS_HREF && pending > 0 && (
                  <span className="num absolute top-0.5 right-[calc(50%-1.6rem)] grid h-4.5 min-w-4.5 place-items-center rounded-full bg-accent px-1 text-[11px] font-semibold text-ink">
                    {pending}
                  </span>
                )}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setMoreOpen((open) => !open)}
            aria-expanded={moreOpen}
            aria-controls="admin-more"
            className={`flex h-14 flex-col items-center justify-center gap-1 rounded-2xl text-xs ${moreActive || moreOpen ? "font-semibold text-ink" : "text-ink-soft"}`}
          >
            <span
              className={`grid h-7 w-12 place-items-center rounded-full transition-colors ${
                moreActive && !moreOpen ? "bg-ink text-white" : moreOpen ? "bg-well-deep" : ""
              }`}
            >
              {moreOpen ? <X size={18} aria-hidden /> : <Ellipsis size={18} aria-hidden />}
            </span>
            More
          </button>
        </nav>
      </div>
    </>
  );
}
