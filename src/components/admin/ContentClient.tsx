"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { updatePropertyContent, saveRooms } from "@/src/lib/admin/actions";
import { ICON_KEYS, ICONS } from "@/src/components/icons";
import { Sparkles } from "lucide-react";
import { PageHeader, Panel, Field, btn, inputCls } from "./ui";

type Contact = { name: string; phone: string };
type Rule = { icon: string; bm: string; en: string };
type Amenity = { icon: string; category: string; bm: string; en: string };
type Near = { bm: string; en: string; dist: string };
type RoomRow = { id?: number; name: string; nameEn: string; bed: string; hasAircond: boolean; hasFan: boolean };

type Form = {
  propertyId: number;
  name: string;
  descriptionBm: string;
  descriptionEn: string;
  address: string;
  maxGuests: number;
  checkInTime: string;
  checkOutTime: string;
  deposit: number;
  contacts: Contact[];
  rules: Rule[];
  amenities: Amenity[];
  shortName: string;
  kind: string;
  area: string;
  taglineBm: string;
  taglineEn: string;
  nearby: Near[];
  rooms: RoomRow[];
};

type ListKey = "contacts" | "rules" | "amenities" | "nearby" | "rooms";

const CATS = [
  { key: "bilik", label: "Rooms" },
  { key: "dapur", label: "Kitchen" },
  { key: "hiburan", label: "Entertainment" },
  { key: "lain", label: "Other" },
];

function IconSelect({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  const Icon = ICONS[value] ?? Sparkles;
  return (
    <div className="relative">
      <Icon size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" aria-hidden />
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={`${inputCls} w-28 pl-9`}>
        {ICON_KEYS.map((k) => (
          <option key={k} value={k}>{k}</option>
        ))}
      </select>
    </div>
  );
}

export function ContentClient({ initial }: { initial: Form }) {
  const [f, setF] = useState<Form>(initial);
  const [saved, setSaved] = useState<Form>(initial);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, start] = useTransition();
  const router = useRouter();
  const dirty = JSON.stringify(f) !== JSON.stringify(saved);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((x) => ({ ...x, [k]: v }));
  const setItem = <K extends ListKey>(k: K, i: number, patch: Partial<Form[K][number]>) =>
    setF((x) => ({ ...x, [k]: (x[k] as Form[K][number][]).map((it, j) => (j === i ? { ...it, ...patch } : it)) }));
  const removeItem = (k: ListKey, i: number) =>
    setF((x) => ({ ...x, [k]: (x[k] as unknown[]).filter((_, j) => j !== i) }));

  const save = () =>
    start(async () => {
      await updatePropertyContent(f.propertyId, {
        name: f.name,
        descriptionBm: f.descriptionBm,
        descriptionEn: f.descriptionEn,
        address: f.address,
        maxGuests: Number(f.maxGuests),
        checkInTime: f.checkInTime,
        checkOutTime: f.checkOutTime,
        deposit: Number(f.deposit),
        contacts: JSON.stringify(f.contacts.filter((c) => c.phone.trim())),
        rules: JSON.stringify(f.rules.filter((r) => r.bm.trim() || r.en.trim())),
        amenities: JSON.stringify(f.amenities.filter((a) => a.bm.trim() || a.en.trim())),
        shortName: f.shortName,
        kind: f.kind,
        area: f.area,
        taglineBm: f.taglineBm,
        taglineEn: f.taglineEn,
        nearby: JSON.stringify(f.nearby.filter((n) => n.bm.trim() || n.en.trim())),
      });
      if (JSON.stringify(f.rooms) !== JSON.stringify(saved.rooms)) {
        await saveRooms(f.propertyId, f.rooms.filter((r) => r.name.trim()));
        router.refresh(); // remounts with real room ids
      }
      setSaved(f);
      setMsg("Saved. The website is updated.");
    });

  return (
    <div className="pb-24">
      <PageHeader title="House info" lead="Everything guests read about the house. Changes go live when you save." />

      <div className="space-y-6">
        <Panel title="Basics">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" htmlFor="c-name">
              <input id="c-name" value={f.name} onChange={(e) => set("name", e.target.value)} className={inputCls} />
            </Field>
            <Field label="Short name (top of the page)" htmlFor="c-short">
              <input id="c-short" value={f.shortName} onChange={(e) => set("shortName", e.target.value)} className={inputCls} />
            </Field>
            <Field label="Area" htmlFor="c-area" hint="Shown above the headline, e.g. Indera Sempurna, Kuantan">
              <input id="c-area" value={f.area} onChange={(e) => set("area", e.target.value)} className={inputCls} />
            </Field>
            <Field label="Type" htmlFor="c-kind" hint="Picks the drawing shown until you upload a cover photo">
              <select id="c-kind" value={f.kind} onChange={(e) => set("kind", e.target.value)} className={inputCls}>
                <option value="house">House</option>
                <option value="condo">Condo</option>
              </select>
            </Field>
            <Field label="Headline (BM)" htmlFor="c-tbm">
              <input id="c-tbm" value={f.taglineBm} onChange={(e) => set("taglineBm", e.target.value)} className={inputCls} />
            </Field>
            <Field label="Headline (EN)" htmlFor="c-ten">
              <input id="c-ten" value={f.taglineEn} onChange={(e) => set("taglineEn", e.target.value)} className={inputCls} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Address" htmlFor="c-addr">
                <input id="c-addr" value={f.address} onChange={(e) => set("address", e.target.value)} className={inputCls} />
              </Field>
            </div>
            <Field label="Description (BM)" htmlFor="c-dbm">
              <textarea id="c-dbm" rows={4} value={f.descriptionBm} onChange={(e) => set("descriptionBm", e.target.value)} className={`${inputCls} h-auto py-2.5`} />
            </Field>
            <Field label="Description (EN)" htmlFor="c-den">
              <textarea id="c-den" rows={4} value={f.descriptionEn} onChange={(e) => set("descriptionEn", e.target.value)} className={`${inputCls} h-auto py-2.5`} />
            </Field>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Field label="Max guests" htmlFor="c-max">
              <input id="c-max" type="number" min={1} value={f.maxGuests} onChange={(e) => set("maxGuests", Number(e.target.value))} className={inputCls} />
            </Field>
            <Field label="Deposit (RM)" htmlFor="c-dep">
              <input id="c-dep" type="number" min={0} value={f.deposit} onChange={(e) => set("deposit", Number(e.target.value))} className={inputCls} />
            </Field>
            <Field label="Check-in" htmlFor="c-in">
              <input id="c-in" type="time" value={f.checkInTime} onChange={(e) => set("checkInTime", e.target.value)} className={inputCls} />
            </Field>
            <Field label="Check-out" htmlFor="c-out">
              <input id="c-out" type="time" value={f.checkOutTime} onChange={(e) => set("checkOutTime", e.target.value)} className={inputCls} />
            </Field>
          </div>
        </Panel>

        <Panel
          title="Rooms"
          action={
            <button onClick={() => set("rooms", [...f.rooms, { name: "", nameEn: "", bed: "", hasAircond: false, hasFan: true }])} className={btn.ghost}>
              <Plus size={16} aria-hidden /> Add
            </button>
          }
        >
          {f.rooms.length === 0 ? (
            <p className="text-sm text-ink-soft">No rooms yet. Add each bedroom (and the living room if guests sleep there) so they show on the website.</p>
          ) : (
            <ul className="space-y-3">
              {f.rooms.map((r, i) => (
                <li key={r.id ?? `new-${i}`} className="flex flex-wrap items-center gap-2 lg:flex-nowrap">
                  <input aria-label="Room name (BM)" value={r.name} onChange={(e) => setItem("rooms", i, { name: e.target.value })} placeholder="Bilik 1" className={`${inputCls} lg:w-32`} />
                  <input aria-label="Room name (EN)" value={r.nameEn} onChange={(e) => setItem("rooms", i, { nameEn: e.target.value })} placeholder="Room 1" className={`${inputCls} lg:w-32`} />
                  <input aria-label="Bed" value={r.bed} onChange={(e) => setItem("rooms", i, { bed: e.target.value })} placeholder="1 katil queen (blank if no bed)" className={inputCls} />
                  <label className="flex h-10 shrink-0 items-center gap-2 rounded-xl border border-line bg-white px-3 text-sm">
                    <input type="checkbox" checked={r.hasAircond} onChange={(e) => setItem("rooms", i, { hasAircond: e.target.checked })} className="accent-[var(--ink)]" /> Aircond
                  </label>
                  <label className="flex h-10 shrink-0 items-center gap-2 rounded-xl border border-line bg-white px-3 text-sm">
                    <input type="checkbox" checked={r.hasFan} onChange={(e) => setItem("rooms", i, { hasFan: e.target.checked })} className="accent-[var(--ink)]" /> Fan
                  </label>
                  <button onClick={() => removeItem("rooms", i)} className={btn.ghost} aria-label={`Remove ${r.name || "room"}`}>
                    <Trash2 size={16} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Nearby places"
          action={
            <button onClick={() => set("nearby", [...f.nearby, { bm: "", en: "", dist: "" }])} className={btn.ghost}>
              <Plus size={16} aria-hidden /> Add
            </button>
          }
        >
          {f.nearby.length === 0 && <p className="text-sm text-ink-soft">None yet. Add shops, beaches or towns with how far they are.</p>}
          <ul className="space-y-2">
            {f.nearby.map((n, i) => (
              <li key={i} className="flex flex-wrap gap-2 sm:flex-nowrap">
                <input aria-label="Place (BM)" value={n.bm} onChange={(e) => setItem("nearby", i, { bm: e.target.value })} placeholder="BM" className={inputCls} />
                <input aria-label="Place (EN)" value={n.en} onChange={(e) => setItem("nearby", i, { en: e.target.value })} placeholder="English" className={inputCls} />
                <input aria-label="Distance" value={n.dist} onChange={(e) => setItem("nearby", i, { dist: e.target.value })} placeholder="5 km" className={`${inputCls} w-28`} />
                <button onClick={() => removeItem("nearby", i)} className={btn.ghost} aria-label="Remove place">
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel
          title="WhatsApp contacts"
          action={
            <button onClick={() => set("contacts", [...f.contacts, { name: "", phone: "" }])} className={btn.ghost}>
              <Plus size={16} aria-hidden /> Add
            </button>
          }
        >
          <p className="mb-4 text-sm text-ink-soft">The first contact receives website bookings.</p>
          <ul className="space-y-2">
            {f.contacts.map((c, i) => (
              <li key={i} className="flex gap-2">
                <input aria-label="Name" value={c.name} onChange={(e) => setItem("contacts", i, { name: e.target.value })} placeholder="Name" className={inputCls} />
                <input aria-label="Phone" inputMode="tel" value={c.phone} onChange={(e) => setItem("contacts", i, { phone: e.target.value })} placeholder="0123456789" className={inputCls} />
                <button onClick={() => removeItem("contacts", i)} className={btn.ghost} aria-label={`Remove ${c.name || "contact"}`}>
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel
          title="House rules"
          action={
            <button onClick={() => set("rules", [...f.rules, { icon: "sparkles", bm: "", en: "" }])} className={btn.ghost}>
              <Plus size={16} aria-hidden /> Add
            </button>
          }
        >
          <ul className="space-y-3">
            {f.rules.map((r, i) => (
              <li key={i} className="flex flex-wrap gap-2 sm:flex-nowrap">
                <IconSelect label="Icon" value={r.icon} onChange={(v) => setItem("rules", i, { icon: v })} />
                <input aria-label="Rule in BM" value={r.bm} onChange={(e) => setItem("rules", i, { bm: e.target.value })} placeholder="BM" className={inputCls} />
                <input aria-label="Rule in English" value={r.en} onChange={(e) => setItem("rules", i, { en: e.target.value })} placeholder="English" className={inputCls} />
                <button onClick={() => removeItem("rules", i)} className={btn.ghost} aria-label="Remove rule">
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel
          title="What's in the house"
          action={
            <button onClick={() => set("amenities", [...f.amenities, { icon: "sparkles", category: "lain", bm: "", en: "" }])} className={btn.ghost}>
              <Plus size={16} aria-hidden /> Add
            </button>
          }
        >
          <ul className="space-y-3">
            {f.amenities.map((a, i) => (
              <li key={i} className="flex flex-wrap gap-2 sm:flex-nowrap">
                <IconSelect label="Icon" value={a.icon} onChange={(v) => setItem("amenities", i, { icon: v })} />
                <select aria-label="Group" value={a.category} onChange={(e) => setItem("amenities", i, { category: e.target.value })} className={`${inputCls} w-36`}>
                  {CATS.map((c) => (
                    <option key={c.key} value={c.key}>{c.label}</option>
                  ))}
                </select>
                <input aria-label="Item in BM" value={a.bm} onChange={(e) => setItem("amenities", i, { bm: e.target.value })} placeholder="BM" className={inputCls} />
                <input aria-label="Item in English" value={a.en} onChange={(e) => setItem("amenities", i, { en: e.target.value })} placeholder="English" className={inputCls} />
                <button onClick={() => removeItem("amenities", i)} className={btn.ghost} aria-label="Remove item">
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      {/* sticky save bar */}
      <div
        className={`fixed inset-x-4 bottom-4 z-30 mx-auto flex max-w-xl items-center justify-between gap-4 rounded-full border border-ink bg-white py-2 pr-2 pl-5 transition-[transform,opacity] duration-[220ms] ease-out md:left-64 ${
          dirty || msg ? "" : "pointer-events-none translate-y-[150%] opacity-0"
        }`}
        role="status"
      >
        <span className="text-sm">{dirty ? "You have unsaved changes." : msg}</span>
        <div className="flex gap-2">
          {dirty && (
            <button onClick={() => setF(saved)} className={btn.ghost}>Undo</button>
          )}
          {dirty ? (
            <button onClick={save} disabled={busy} className={btn.primary}>Save</button>
          ) : (
            <button onClick={() => setMsg(null)} className={btn.ghost}>OK</button>
          )}
        </div>
      </div>
    </div>
  );
}
