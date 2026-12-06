"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { btn } from "../ui/primitives";

export type MonthEarnings = { label: string; revenue: number };

const WINDOW = 6;

export function EarningsChart({ months }: { months: MonthEarnings[] }) {
  const [shift, setShift] = useState(0);
  const maxShift = Math.max(0, months.length - WINDOW);
  const visible = months.slice(Math.max(0, months.length - WINDOW - shift), months.length - shift);
  const tallest = Math.max(1, ...visible.map((m) => m.revenue));
  const total = visible.reduce((sum, m) => sum + m.revenue, 0);
  const range = shift > 0 ? `${visible[0]?.label} to ${visible[visible.length - 1]?.label}` : "last 6 months";

  return (
    <div className="pt-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-ink-soft">
          Earnings, {range}
          {total > 0 && <span className="num">, RM{total.toLocaleString()}</span>}
        </p>
        {maxShift > 0 && (
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => setShift((s) => Math.min(maxShift, s + 1))} disabled={shift >= maxShift} aria-label="Earlier months" className={btn.round}>
              <ChevronLeft size={16} aria-hidden />
            </button>
            <button type="button" onClick={() => setShift((s) => Math.max(0, s - 1))} disabled={shift === 0} aria-label="Later months" className={btn.round}>
              <ChevronRight size={16} aria-hidden />
            </button>
          </div>
        )}
      </div>
      <div className="mt-4 flex h-40 items-end gap-3 sm:gap-6" role="list">
        {visible.map((month, i) => (
          <div key={month.label + i} role="listitem" className="flex h-full flex-1 flex-col items-center justify-end gap-2">
            <span className="num text-xs text-ink-soft">{month.revenue > 0 ? `RM${month.revenue}` : ""}</span>
            <div
              className={`w-full max-w-14 rounded-t-xl ${i === visible.length - 1 && shift === 0 ? "bg-accent" : "bg-tint"}`}
              style={{ height: `${Math.max(3, (month.revenue / tallest) * 100)}%` }}
              aria-label={`${month.label}: RM${month.revenue}`}
            />
            <span className="text-sm">{month.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
