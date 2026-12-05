"use client";

import type { PropertyContent } from "@/src/lib/admin/actions/property";
import { Field, Panel, inputCls, textareaCls } from "../ui/primitives";

type Basics = Omit<PropertyContent, "contacts" | "rules" | "amenities" | "nearby">;

export function BasicsPanel({ value, onChange }: { value: Basics; onChange: (key: keyof Basics, next: string | number) => void }) {
  const text = (key: keyof Basics, id: string, label: string, hint?: string) => (
    <Field label={label} htmlFor={id} hint={hint}>
      <input id={id} value={String(value[key])} onChange={(e) => onChange(key, e.target.value)} className={inputCls} />
    </Field>
  );

  return (
    <Panel title="Basics">
      <div className="grid gap-4 sm:grid-cols-2">
        {text("name", "c-name", "Full name")}
        {text("shortName", "c-short", "Short name (top of the page)")}
        {text("area", "c-area", "Area", "Shown above the headline, e.g. Indera Sempurna, Kuantan")}
        <Field label="Type" htmlFor="c-kind" hint="Picks the drawing shown until you upload a cover photo">
          <select id="c-kind" value={value.kind} onChange={(e) => onChange("kind", e.target.value)} className={inputCls}>
            <option value="house">House</option>
            <option value="condo">Condo</option>
          </select>
        </Field>
        {text("taglineBm", "c-tbm", "Headline (BM)")}
        {text("taglineEn", "c-ten", "Headline (EN)")}
        <div className="sm:col-span-2">{text("address", "c-addr", "Address")}</div>
        <Field label="Description (BM)" htmlFor="c-dbm">
          <textarea id="c-dbm" rows={4} value={value.descriptionBm} onChange={(e) => onChange("descriptionBm", e.target.value)} className={textareaCls} />
        </Field>
        <Field label="Description (EN)" htmlFor="c-den">
          <textarea id="c-den" rows={4} value={value.descriptionEn} onChange={(e) => onChange("descriptionEn", e.target.value)} className={textareaCls} />
        </Field>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Field label="Max guests" htmlFor="c-max">
          <input id="c-max" type="number" min={1} value={value.maxGuests} onChange={(e) => onChange("maxGuests", Number(e.target.value))} className={inputCls} />
        </Field>
        <Field label="Deposit (RM)" htmlFor="c-dep">
          <input id="c-dep" type="number" min={0} value={value.deposit} onChange={(e) => onChange("deposit", Number(e.target.value))} className={inputCls} />
        </Field>
        <Field label="Check-in" htmlFor="c-in">
          <input id="c-in" type="time" value={value.checkInTime} onChange={(e) => onChange("checkInTime", e.target.value)} className={inputCls} />
        </Field>
        <Field label="Check-out" htmlFor="c-out">
          <input id="c-out" type="time" value={value.checkOutTime} onChange={(e) => onChange("checkOutTime", e.target.value)} className={inputCls} />
        </Field>
      </div>
    </Panel>
  );
}
