"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronsUpDown } from "lucide-react";
import { switchAdminProperty } from "@/src/lib/admin/actions/property";

export type AdminStay = { id: number; name: string; slug: string; pending: number };

export function StaySwitcher({ stays, currentId }: { stays: AdminStay[]; currentId: number }) {
  const router = useRouter();
  const [switching, start] = useTransition();
  const waitingElsewhere = stays.filter((s) => s.id !== currentId).reduce((sum, s) => sum + s.pending, 0);

  const switchTo = (id: number) =>
    start(async () => {
      await switchAdminProperty(id);
      router.refresh();
    });

  return (
    <div className="px-4 pt-3 pb-4 md:px-3 md:pt-5 md:pb-0">
      <label htmlFor="stay-switch" className="sr-only">Managing</label>
      <div className={`relative ${switching ? "opacity-55" : ""}`}>
        <select
          id="stay-switch"
          value={currentId}
          disabled={switching}
          onChange={(e) => switchTo(Number(e.target.value))}
          className="h-11 w-full appearance-none rounded-2xl border border-line bg-white pr-9 pl-4 text-base font-semibold md:text-sm"
        >
          {stays.map((stay) => (
            <option key={stay.id} value={stay.id}>
              {stay.name}
              {stay.pending ? ` (${stay.pending} waiting)` : ""}
            </option>
          ))}
        </select>
        <ChevronsUpDown size={16} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-ink-soft" aria-hidden />
      </div>
      {waitingElsewhere > 0 && <p className="mt-1.5 px-1 text-xs text-accent-deep">{waitingElsewhere} waiting at your other stay</p>}
    </div>
  );
}
