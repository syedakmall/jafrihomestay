import type { ReactNode } from "react";

export const inputCls =
  "h-10 w-full rounded-xl border border-line bg-white px-3.5 text-base outline-none transition-colors placeholder:text-ink-soft/60 focus-visible:border-ink focus-visible:outline-none sm:text-sm";

export const btn = {
  primary:
    "inline-flex h-10 items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-55",
  secondary:
    "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-55",
  ghost:
    "inline-flex h-9 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-semibold text-ink-soft transition-colors hover:bg-well hover:text-ink disabled:cursor-not-allowed disabled:opacity-55",
  danger:
    "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-danger transition-colors hover:border-danger disabled:cursor-not-allowed disabled:opacity-55",
};

export function PageHeader({ title, lead, action }: { title: string; lead?: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl tracking-[-0.02em] sm:text-4xl">{title}</h1>
        {lead && <p className="mt-1.5 text-ink-soft">{lead}</p>}
      </div>
      {action}
    </div>
  );
}

const STATUS: Record<string, { label: string; cls: string }> = {
  pending: { label: "Waiting", cls: "bg-tint text-ink" },
  confirmed: { label: "Confirmed", cls: "bg-go-deep text-white" },
  completed: { label: "Stayed", cls: "bg-well-deep text-ink" },
  cancelled: { label: "Cancelled", cls: "bg-white text-ink-soft line-through border border-line" },
};

export function StatusPill({ status }: { status: string }) {
  const s = STATUS[status] ?? { label: status, cls: "bg-well" };
  return <span className={`inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold ${s.cls}`}>{s.label}</span>;
}

export function Field({ label, htmlFor, children, hint }: { label: string; htmlFor?: string; children: ReactNode; hint?: string }) {
  return (
    <div className="min-w-0">
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm text-ink-soft">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-ink-soft">{hint}</p>}
    </div>
  );
}

export function Panel({ title, children, action }: { title?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="rounded-3xl border border-line bg-white p-5 sm:p-6">
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-4">
          {title && <h2 className="font-display text-xl">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** "Fri 12 Dec" from YYYY-MM-DD, timezone-safe. */
export function niceDate(s: string, withDay = true) {
  const [y, m, d] = s.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return `${withDay ? DAYS[dt.getDay()] + " " : ""}${d} ${MONTHS[m - 1]}`;
}

export function nightsOf(a: string, b: string) {
  const [y1, m1, d1] = a.split("-").map(Number);
  const [y2, m2, d2] = b.split("-").map(Number);
  return Math.round((new Date(y2, m2 - 1, d2).getTime() - new Date(y1, m1 - 1, d1).getTime()) / 86400000);
}
