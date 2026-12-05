"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveRooms, updatePropertyContent, type PropertyContent, type RoomInput } from "@/src/lib/admin/actions/property";
import { PageHeader, inputCls } from "../ui/primitives";
import { BasicsPanel } from "./BasicsPanel";
import { IconSelect, ListPanel } from "./ListPanel";
import { SaveBar } from "./SaveBar";

type ContentForm = PropertyContent & { propertyId: number; rooms: RoomInput[] };

const AMENITY_GROUPS = [
  { key: "bilik", label: "Rooms" },
  { key: "dapur", label: "Kitchen" },
  { key: "hiburan", label: "Entertainment" },
  { key: "lain", label: "Other" },
];

const CHECKBOX = "flex h-10 shrink-0 items-center gap-2 rounded-xl border border-line bg-white px-3 text-sm";

export function ContentClient({ initial }: { initial: ContentForm }) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, start] = useTransition();
  const dirty = JSON.stringify(form) !== JSON.stringify(saved);

  const set = <K extends keyof ContentForm>(key: K, value: ContentForm[K]) => setForm((f) => ({ ...f, [key]: value }));

  const save = () =>
    start(async () => {
      const { propertyId, rooms, ...content } = form;
      await updatePropertyContent(propertyId, content);
      if (JSON.stringify(rooms) !== JSON.stringify(saved.rooms)) {
        await saveRooms(propertyId, rooms.filter((r) => r.name.trim()));
        router.refresh();
      }
      setSaved(form);
      setMessage("Saved. The website is updated.");
    });

  return (
    <div className="pb-24">
      <PageHeader title="House info" lead="Everything guests read about the house. Changes go live when you save." />

      <div className="space-y-6">
        <BasicsPanel value={form} onChange={(key, value) => setForm((f) => ({ ...f, [key]: value }))} />

        <ListPanel
          title="Rooms"
          items={form.rooms}
          blank={{ name: "", nameEn: "", bed: "", hasAircond: false, hasFan: true }}
          onChange={(rooms) => set("rooms", rooms)}
          empty="No rooms yet. Add each bedroom (and the living room if guests sleep there) so they show on the website."
          itemKey={(room, i) => room.id ?? `new-${i}`}
          rowClassName="flex flex-wrap items-center gap-2 lg:flex-nowrap"
          removeLabel={(room) => `Remove ${room.name || "room"}`}
        >
          {(room, update) => (
            <>
              <input aria-label="Room name (BM)" value={room.name} onChange={(e) => update({ name: e.target.value })} placeholder="Bilik 1" className={`${inputCls} lg:w-32`} />
              <input aria-label="Room name (EN)" value={room.nameEn} onChange={(e) => update({ nameEn: e.target.value })} placeholder="Room 1" className={`${inputCls} lg:w-32`} />
              <input aria-label="Bed" value={room.bed} onChange={(e) => update({ bed: e.target.value })} placeholder="1 katil queen (blank if no bed)" className={inputCls} />
              <label className={CHECKBOX}>
                <input type="checkbox" checked={room.hasAircond} onChange={(e) => update({ hasAircond: e.target.checked })} className="accent-[var(--ink)]" /> Aircond
              </label>
              <label className={CHECKBOX}>
                <input type="checkbox" checked={room.hasFan} onChange={(e) => update({ hasFan: e.target.checked })} className="accent-[var(--ink)]" /> Fan
              </label>
            </>
          )}
        </ListPanel>

        <ListPanel
          title="Nearby places"
          items={form.nearby}
          blank={{ bm: "", en: "", dist: "" }}
          onChange={(nearby) => set("nearby", nearby)}
          empty="None yet. Add shops, beaches or towns with how far they are."
          removeLabel={() => "Remove place"}
        >
          {(place, update) => (
            <>
              <input aria-label="Place (BM)" value={place.bm} onChange={(e) => update({ bm: e.target.value })} placeholder="BM" className={inputCls} />
              <input aria-label="Place (EN)" value={place.en} onChange={(e) => update({ en: e.target.value })} placeholder="English" className={inputCls} />
              <input aria-label="Distance" value={place.dist} onChange={(e) => update({ dist: e.target.value })} placeholder="5 km" className={`${inputCls} w-28`} />
            </>
          )}
        </ListPanel>

        <ListPanel
          title="WhatsApp contacts"
          items={form.contacts}
          blank={{ name: "", phone: "" }}
          onChange={(contacts) => set("contacts", contacts)}
          intro={<p className="mb-4 text-sm text-ink-soft">The first contact receives website bookings.</p>}
          rowClassName="flex gap-2"
          removeLabel={(contact) => `Remove ${contact.name || "contact"}`}
        >
          {(contact, update) => (
            <>
              <input aria-label="Name" value={contact.name} onChange={(e) => update({ name: e.target.value })} placeholder="Name" className={inputCls} />
              <input aria-label="Phone" inputMode="tel" value={contact.phone} onChange={(e) => update({ phone: e.target.value })} placeholder="0123456789" className={inputCls} />
            </>
          )}
        </ListPanel>

        <ListPanel
          title="House rules"
          items={form.rules}
          blank={{ icon: "sparkles", bm: "", en: "" }}
          onChange={(rules) => set("rules", rules)}
          removeLabel={() => "Remove rule"}
        >
          {(rule, update) => (
            <>
              <IconSelect value={rule.icon} onChange={(icon) => update({ icon })} />
              <input aria-label="Rule in BM" value={rule.bm} onChange={(e) => update({ bm: e.target.value })} placeholder="BM" className={inputCls} />
              <input aria-label="Rule in English" value={rule.en} onChange={(e) => update({ en: e.target.value })} placeholder="English" className={inputCls} />
            </>
          )}
        </ListPanel>

        <ListPanel
          title="What's in the house"
          items={form.amenities}
          blank={{ icon: "sparkles", category: "lain", bm: "", en: "" }}
          onChange={(amenities) => set("amenities", amenities)}
          removeLabel={() => "Remove item"}
        >
          {(amenity, update) => (
            <>
              <IconSelect value={amenity.icon} onChange={(icon) => update({ icon })} />
              <select aria-label="Group" value={amenity.category} onChange={(e) => update({ category: e.target.value })} className={`${inputCls} w-36`}>
                {AMENITY_GROUPS.map((group) => (
                  <option key={group.key} value={group.key}>{group.label}</option>
                ))}
              </select>
              <input aria-label="Item in BM" value={amenity.bm} onChange={(e) => update({ bm: e.target.value })} placeholder="BM" className={inputCls} />
              <input aria-label="Item in English" value={amenity.en} onChange={(e) => update({ en: e.target.value })} placeholder="English" className={inputCls} />
            </>
          )}
        </ListPanel>
      </div>

      <SaveBar dirty={dirty} message={message} busy={busy} onSave={save} onUndo={() => setForm(saved)} onDismiss={() => setMessage(null)} />
    </div>
  );
}
