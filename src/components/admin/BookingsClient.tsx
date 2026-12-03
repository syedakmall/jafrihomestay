"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { Plus, Search, X, MessageCircle, Phone } from "lucide-react";
import type { Booking } from "@/src/lib/db/schema";
import { setBookingStatus, updateBookingNotes, setDepositRefunded, createManualBooking } from "@/src/lib/admin/actions";
import { quote, fromISO, type RateRules } from "@/src/lib/pricing";
import { waLink } from "@/src/lib/wa";
import { PageHeader, StatusPill, Field, btn, inputCls, niceDate, nightsOf } from "./ui";

const TABS = [
  { key: "upcoming", label: "Upcoming" },
  { key: "pending", label: "Waiting" },
  { key: "past", label: "Past" },
  { key: "cancelled", label: "Cancelled" },
  { key: "all", label: "All" },
] as const;
type Tab = (typeof TABS)[number]["key"];

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function BookingsClient({
  propertyId,
  rules,
  bookings,
  openId,
  startNew,
}: {
  propertyId: number;
  rules: RateRules;
  bookings: Booking[];
  openId: number | null;
  startNew: boolean;
}) {
  const [tab, setTab] = useState<Tab>("upcoming");
  const [q, setQ] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(openId);
  const [creating, setCreating] = useState(startNew);
  const today = todayISO();

  const inTab = (b: Booking, t: Tab) => {
    if (t === "all") return true;
    if (t === "pending") return b.status === "pending";
    if (t === "cancelled") return b.status === "cancelled";
    if (t === "past") return b.status === "completed" || (b.status === "confirmed" && b.checkOut < today);
    return (b.status === "confirmed" || b.status === "pending") && b.checkOut >= today;
  };

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return bookings
      .filter((b) => inTab(b, tab))
      .filter((b) => !term || `${b.guestName} ${b.phone} ${b.ref}`.toLowerCase().includes(term))
      .sort((a, b) => (tab === "upcoming" || tab === "pending" ? a.checkIn.localeCompare(b.checkIn) : b.checkIn.localeCompare(a.checkIn)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookings, tab, q]);

  const selected = bookings.find((b) => b.id === selectedId) ?? null;

  return (
    <div>
      <PageHeader
        title="Bookings"
        lead="Website requests land here as Waiting. Add WhatsApp or phone bookings yourself so the calendar stays right."
        action={
          <button onClick={() => setCreating(true)} className={btn.primary}>
            <Plus size={16} aria-hidden /> Add booking
          </button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 overflow-x-auto rounded-full border border-line bg-white p-1" role="tablist">
          {TABS.map((t) => {
            const count = bookings.filter((b) => inTab(b, t.key)).length;
            return (
              <button
                key={t.key}
                role="tab"
                aria-selected={tab === t.key}
                onClick={() => setTab(t.key)}
                className={`flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm transition-colors ${
                  tab === t.key ? "bg-ink font-semibold text-white" : "text-ink-soft hover:text-ink"
                }`}
              >
                {t.label}
                <span className={`num text-xs ${tab === t.key ? "text-well" : "text-ink-soft"}`}>{count}</span>
              </button>
            );
          })}
        </div>
        <label className="relative sm:w-64">
          <span className="sr-only">Search bookings</span>
          <Search size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-soft" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, phone or ref" className={`${inputCls} rounded-full pl-10`} />
        </label>
      </div>

      <div className="mt-6 overflow-hidden rounded-3xl border border-line bg-white">
        {list.length === 0 ? (
          <p className="px-6 py-14 text-center text-ink-soft">
            {q ? "No bookings match that search." : tab === "pending" ? "Nothing waiting for a reply." : "No bookings here yet."}
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {list.map((b) => (
              <li key={b.id}>
                <button
                  onClick={() => setSelectedId(b.id)}
                  className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-5 py-4 text-left transition-colors hover:bg-paper sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1.3fr)_5rem_6rem_6.5rem]"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{b.guestName}</span>
                    <span className="num block text-sm text-ink-soft">{b.ref}</span>
                  </span>
                  <span className="num order-3 col-span-2 text-sm sm:order-none sm:col-span-1 sm:text-base">
                    {niceDate(b.checkIn)} to {niceDate(b.checkOut, false)}
                    <span className="block text-sm text-ink-soft">{nightsOf(b.checkIn, b.checkOut)} nights</span>
                  </span>
                  <span className="num hidden text-ink-soft sm:block">{b.guests} pax</span>
                  <span className="num hidden sm:block">RM{b.total}</span>
                  <span className="justify-self-end">
                    <StatusPill status={b.status} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {selected && <BookingDrawer key={selected.id} booking={selected} onClose={() => setSelectedId(null)} />}
      {creating && <NewBookingDialog propertyId={propertyId} rules={rules} onClose={() => setCreating(false)} />}
    </div>
  );
}

function useModal(onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  return {
    ref,
    onClose,
    onClick: (e: React.MouseEvent) => e.target === ref.current && ref.current?.close(),
  };
}

function BookingDrawer({ booking: b, onClose }: { booking: Booking; onClose: () => void }) {
  const modal = useModal(onClose);
  const [notes, setNotes] = useState(b.notes);
  const [busy, start] = useTransition();
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const status = (s: string) =>
    start(async () => {
      const res = await setBookingStatus(b.id, s);
      setMsg(res.ok ? null : { kind: "err", text: "Can't confirm: those dates overlap another active booking." });
    });

  const nights = nightsOf(b.checkIn, b.checkOut);

  return (
    <dialog
      {...modal}
      className="ml-auto mr-0 h-dvh max-h-dvh w-full max-w-md bg-paper p-0 text-ink"
      aria-labelledby="drawer-title"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
          <div>
            <p className="num text-sm text-ink-soft">{b.ref}</p>
            <h2 id="drawer-title" className="font-display text-2xl">{b.guestName}</h2>
            <div className="mt-2"><StatusPill status={b.status} /></div>
          </div>
          <button onClick={() => modal.ref.current?.close()} className={btn.ghost} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
          <div className="grid grid-cols-2 overflow-hidden rounded-2xl border border-line bg-white">
            <div className="px-4 py-3">
              <p className="text-sm text-ink-soft">Check-in</p>
              <p className="num font-semibold">{niceDate(b.checkIn)}</p>
            </div>
            <div className="border-l border-line px-4 py-3">
              <p className="text-sm text-ink-soft">Check-out</p>
              <p className="num font-semibold">{niceDate(b.checkOut)}</p>
            </div>
          </div>

          <dl className="num space-y-2">
            {[
              ["Nights", String(nights)],
              ["Guests", String(b.guests)],
              ["Stay total", `RM${b.total}`],
              ["Deposit", `RM${b.deposit}${b.depositRefunded ? " (returned)" : ""}`],
              ["Booked on", niceDate(b.createdAt.slice(0, 10))],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between">
                <dt className="text-ink-soft">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>

          <div className="flex gap-2">
            <a href={waLink(b.phone, `Salam ${b.guestName}! Tentang tempahan ${b.ref} (${b.checkIn} hingga ${b.checkOut}).`)} target="_blank" rel="noopener noreferrer" className={`${btn.secondary} flex-1`}>
              <MessageCircle size={16} aria-hidden /> WhatsApp
            </a>
            <a href={`tel:${b.phone}`} className={`${btn.secondary} flex-1`}>
              <Phone size={16} aria-hidden /> <span className="num">{b.phone}</span>
            </a>
          </div>

          <label className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-white px-4 py-3">
            <span>Deposit returned to guest</span>
            <input
              type="checkbox"
              checked={b.depositRefunded}
              disabled={busy}
              onChange={(e) => start(async () => void (await setDepositRefunded(b.id, e.target.checked)))}
              className="h-5 w-5 accent-[var(--ink)]"
            />
          </label>

          <div>
            <Field label="Notes (only you see these)" htmlFor="bk-notes">
              <textarea id="bk-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className={`${inputCls} h-auto py-2.5`} />
            </Field>
            {notes !== b.notes && (
              <button
                disabled={busy}
                onClick={() =>
                  start(async () => {
                    await updateBookingNotes(b.id, notes);
                    setMsg({ kind: "ok", text: "Notes saved." });
                  })
                }
                className={`${btn.secondary} mt-2`}
              >
                Save notes
              </button>
            )}
          </div>

          {msg && (
            <p role="status" className={`rounded-xl bg-white px-4 py-3 text-sm ${msg.kind === "err" ? "text-danger" : ""}`}>
              {msg.text}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-2 border-t border-line px-6 py-4">
          {b.status === "pending" && (
            <>
              <button disabled={busy} onClick={() => status("confirmed")} className={`${btn.primary} flex-1`}>Confirm booking</button>
              <button disabled={busy} onClick={() => status("cancelled")} className={btn.danger}>Decline</button>
            </>
          )}
          {b.status === "confirmed" && (
            <>
              <button disabled={busy} onClick={() => status("completed")} className={`${btn.primary} flex-1`}>Mark as stayed</button>
              <button disabled={busy} onClick={() => status("cancelled")} className={btn.danger}>Cancel booking</button>
            </>
          )}
          {(b.status === "cancelled" || b.status === "completed") && (
            <button disabled={busy} onClick={() => status("pending")} className={`${btn.secondary} flex-1`}>Move back to waiting</button>
          )}
        </div>
      </div>
    </dialog>
  );
}

function NewBookingDialog({ propertyId, rules, onClose }: { propertyId: number; rules: RateRules; onClose: () => void }) {
  const modal = useModal(onClose);
  const [f, setF] = useState({ guestName: "", phone: "", checkIn: "", checkOut: "", guests: 4, notes: "", status: "confirmed" as "pending" | "confirmed" });
  const [totalOverride, setTotalOverride] = useState<string>("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, start] = useTransition();

  const auto = f.checkIn && f.checkOut && f.checkIn < f.checkOut ? quote(rules, fromISO(f.checkIn), fromISO(f.checkOut)).total : 0;
  const total = totalOverride === "" ? auto : Number(totalOverride);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const res = await createManualBooking({ propertyId, ...f, total });
      if (res.ok) modal.ref.current?.close();
      else setErr(res.error ?? "Couldn't save.");
    });
  };

  return (
    <dialog {...modal} className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-3xl bg-paper p-0 text-ink" aria-labelledby="new-title">
      <form onSubmit={save} className="p-6">
        <div className="flex items-start justify-between">
          <h2 id="new-title" className="font-display text-2xl">Add a booking</h2>
          <button type="button" onClick={() => modal.ref.current?.close()} className={btn.ghost} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Guest name" htmlFor="nb-name">
            <input id="nb-name" required value={f.guestName} onChange={(e) => set("guestName", e.target.value)} className={inputCls} />
          </Field>
          <Field label="Phone" htmlFor="nb-phone">
            <input id="nb-phone" inputMode="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} className={inputCls} />
          </Field>
          <Field label="Check-in" htmlFor="nb-in">
            <input id="nb-in" type="date" required value={f.checkIn} onChange={(e) => set("checkIn", e.target.value)} className={inputCls} />
          </Field>
          <Field label="Check-out" htmlFor="nb-out">
            <input id="nb-out" type="date" required min={f.checkIn || undefined} value={f.checkOut} onChange={(e) => set("checkOut", e.target.value)} className={inputCls} />
          </Field>
          <Field label="Guests" htmlFor="nb-guests">
            <input id="nb-guests" type="number" min={1} max={20} value={f.guests} onChange={(e) => set("guests", Number(e.target.value))} className={inputCls} />
          </Field>
          <Field label="Total (RM)" htmlFor="nb-total" hint={auto ? `Calendar price is RM${auto}` : "Pick dates to see the price"}>
            <input id="nb-total" type="number" min={0} value={totalOverride === "" ? (auto || "") : totalOverride} onChange={(e) => setTotalOverride(e.target.value)} className={inputCls} />
          </Field>
        </div>
        <div className="mt-4">
          <Field label="Notes" htmlFor="nb-notes">
            <input id="nb-notes" value={f.notes} onChange={(e) => set("notes", e.target.value)} className={inputCls} placeholder="e.g. paid deposit by bank transfer" />
          </Field>
        </div>
        <fieldset className="mt-4 flex gap-2">
          <legend className="mb-1.5 text-sm text-ink-soft">Status</legend>
          {(["confirmed", "pending"] as const).map((s) => (
            <label key={s} className={`flex h-10 flex-1 cursor-pointer items-center justify-center rounded-full border text-sm transition-colors ${f.status === s ? "border-ink bg-ink font-semibold text-white" : "border-line bg-white"}`}>
              <input type="radio" name="nb-status" value={s} checked={f.status === s} onChange={() => set("status", s)} className="sr-only" />
              {s === "confirmed" ? "Confirmed" : "Waiting"}
            </label>
          ))}
        </fieldset>
        {err && <p role="alert" className="mt-4 rounded-xl bg-white px-4 py-3 text-sm text-danger">{err}</p>}
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={() => modal.ref.current?.close()} className={btn.secondary}>Cancel</button>
          <button type="submit" disabled={busy} className={btn.primary}>Save booking</button>
        </div>
      </form>
    </dialog>
  );
}
