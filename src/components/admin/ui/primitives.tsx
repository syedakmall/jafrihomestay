import type { ReactNode } from "react";

export const inputCls =
  "h-10 w-full rounded-xl border border-line bg-white px-3.5 text-base outline-none transition-colors placeholder:text-ink-soft/60 focus-visible:border-ink focus-visible:outline-none sm:text-sm";

export const textareaCls = `${inputCls} h-auto py-2.5`;

const disabled = "disabled:cursor-not-allowed disabled:opacity-55";

export const btn = {
  primary: `inline-flex h-10 items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90 ${disabled}`,
  secondary: `inline-flex h-10 items-center justify-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold transition-colors hover:border-ink ${disabled}`,
  ghost: `inline-flex h-9 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-semibold text-ink-soft transition-colors hover:bg-well hover:text-ink ${disabled}`,
  danger: `inline-flex h-10 items-center justify-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-danger transition-colors hover:border-danger ${disabled}`,
  round: `grid h-8 w-8 place-items-center rounded-full border border-line transition-colors hover:border-ink ${disabled}`,
};

export type Message = { kind: "ok" | "err"; text: string };

export function Notice({ message, className = "" }: { message: Message | string | null; className?: string }) {
  if (!message) return null;
  const { kind, text } = typeof message === "string" ? { kind: "ok" as const, text: message } : message;
  return (
    <p role={kind === "err" ? "alert" : "status"} className={`rounded-2xl bg-white px-4 py-3 text-sm ${kind === "err" ? "text-danger" : ""} ${className}`}>
      {text}
    </p>
  );
}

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
  const { label, cls } = STATUS[status] ?? { label: status, cls: "bg-well" };
  return <span className={`inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold ${cls}`}>{label}</span>;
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

export function Segmented<T extends string>({
  name,
  legend,
  value,
  options,
  onChange,
}: {
  name: string;
  legend: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="mt-4 flex gap-2">
      <legend className="mb-1.5 text-sm text-ink-soft">{legend}</legend>
      {options.map((option) => (
        <label
          key={option.value}
          className={`flex h-10 flex-1 cursor-pointer items-center justify-center rounded-full border text-sm transition-colors ${
            value === option.value ? "border-ink bg-ink font-semibold text-white" : "border-line bg-white"
          }`}
        >
          <input type="radio" name={name} value={option.value} checked={value === option.value} onChange={() => onChange(option.value)} className="sr-only" />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}
