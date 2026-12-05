"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { addRateOverride, deleteRateOverride, setBaseRates } from "@/src/lib/admin/actions/rates";
import { shortDate } from "@/src/lib/dates";
import { Field, Notice, PageHeader, Panel, btn, inputCls, type Message } from "../ui/primitives";

const EMPTY_OVERRIDE = { start: "", end: "", rate: 250, label: "" };

type Override = { id: number; startDate: string; endDate: string; rate: number; label: string };

export function RatesClient({
  propertyId,
  baseRate,
  weekendRate,
  overrides,
}: {
  propertyId: number;
  baseRate: number;
  weekendRate: number;
  overrides: Override[];
}) {
  const [base, setBase] = useState(baseRate);
  const [weekend, setWeekend] = useState(weekendRate);
  const [draft, setDraft] = useState(EMPTY_OVERRIDE);
  const [msg, setMsg] = useState<Message | null>(null);
  const [busy, start] = useTransition();
  const dirty = base !== baseRate || weekend !== weekendRate;

  const saveBase = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      await setBaseRates(propertyId, Number(base), Number(weekend));
      setMsg({ kind: "ok", text: "Prices saved. The website shows them now." });
    });
  };

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.start || !draft.end || draft.start > draft.end) return setMsg({ kind: "err", text: "The end date must be on or after the start date." });
    start(async () => {
      const res = await addRateOverride(propertyId, draft.start, draft.end, Number(draft.rate), draft.label);
      if (res.ok) {
        setDraft(EMPTY_OVERRIDE);
        setMsg({ kind: "ok", text: "Special price added." });
      } else setMsg({ kind: "err", text: "Couldn't add that price." });
    });
  };

  const sorted = [...overrides].sort((a, b) => a.startDate.localeCompare(b.startDate));

  return (
    <div>
      <PageHeader title="Prices" lead="What guests pay per night. Special prices win over the normal ones." />

      <Notice message={msg} className="mb-6" />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <Panel title="Normal nights">
          <form onSubmit={saveBase} className="space-y-4">
            <Field label="Sunday to Thursday night (RM)" htmlFor="r-base">
              <input id="r-base" type="number" min={0} value={base} onChange={(e) => setBase(Number(e.target.value))} className={inputCls} />
            </Field>
            <Field label="Friday and Saturday night (RM)" htmlFor="r-wk">
              <input id="r-wk" type="number" min={0} value={weekend} onChange={(e) => setWeekend(Number(e.target.value))} className={inputCls} />
            </Field>
            <button type="submit" disabled={busy || !dirty} className={btn.primary}>Save prices</button>
          </form>
        </Panel>

        <Panel title="Special prices">
          {sorted.length === 0 ? (
            <p className="text-ink-soft">None yet. Add one for school holidays, Raya or long weekends.</p>
          ) : (
            <ul className="divide-y divide-line">
              {sorted.map((o) => (
                <li key={o.id} className="flex items-center gap-4 py-3 first:pt-0">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{o.label || "Special price"}</p>
                    <p className="num text-sm text-ink-soft">
                      {shortDate(o.startDate, false)} to {shortDate(o.endDate, false)} {o.endDate.slice(0, 4)}
                    </p>
                  </div>
                  <span className="num font-display text-xl">RM{o.rate}</span>
                  <button
                    disabled={busy}
                    onClick={() => start(async () => void (await deleteRateOverride(o.id)))}
                    className={btn.ghost}
                    aria-label={`Remove ${o.label || "special price"}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={add} className="mt-5 grid gap-3 rounded-2xl bg-paper p-4 sm:grid-cols-2">
            <Field label="Name" htmlFor="o-label">
              <input id="o-label" value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })} placeholder="Cuti sekolah" className={inputCls} />
            </Field>
            <Field label="Price per night (RM)" htmlFor="o-rate">
              <input id="o-rate" type="number" min={0} value={draft.rate} onChange={(e) => setDraft({ ...draft, rate: Number(e.target.value) })} className={inputCls} />
            </Field>
            <Field label="First night" htmlFor="o-start">
              <input id="o-start" type="date" required value={draft.start} onChange={(e) => setDraft({ ...draft, start: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Last night" htmlFor="o-end">
              <input id="o-end" type="date" required min={draft.start || undefined} value={draft.end} onChange={(e) => setDraft({ ...draft, end: e.target.value })} className={inputCls} />
            </Field>
            <div>
              <button type="submit" disabled={busy} className={btn.secondary}>Add special price</button>
            </div>
          </form>
        </Panel>
      </div>
    </div>
  );
}
