"use client";

import type { ReactNode } from "react";
import { Plus, Sparkles, Trash2 } from "lucide-react";
import { ICONS, ICON_KEYS } from "@/src/components/icons";
import { Panel, btn, inputCls } from "../ui/primitives";

type ListPanelProps<T> = {
  title: string;
  items: T[];
  blank: T;
  onChange: (items: T[]) => void;
  intro?: ReactNode;
  empty?: string;
  itemKey?: (item: T, index: number) => string | number;
  rowClassName?: string;
  removeLabel: (item: T) => string;
  children: (item: T, update: (patch: Partial<T>) => void) => ReactNode;
};

export function ListPanel<T>({ title, items, blank, onChange, intro, empty, itemKey, rowClassName, removeLabel, children }: ListPanelProps<T>) {
  const update = (index: number, patch: Partial<T>) => onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  const remove = (index: number) => onChange(items.filter((_, i) => i !== index));

  return (
    <Panel
      title={title}
      action={
        <button onClick={() => onChange([...items, blank])} className={btn.ghost}>
          <Plus size={16} aria-hidden /> Add
        </button>
      }
    >
      {intro}
      {items.length === 0 && empty && <p className="text-sm text-ink-soft">{empty}</p>}
      <ul className="space-y-3">
        {items.map((item, i) => (
          <li key={itemKey ? itemKey(item, i) : i} className={rowClassName ?? "flex flex-wrap gap-2 sm:flex-nowrap"}>
            {children(item, (patch) => update(i, patch))}
            <button onClick={() => remove(i)} className={btn.ghost} aria-label={removeLabel(item)}>
              <Trash2 size={16} />
            </button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export function IconSelect({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const Icon = ICONS[value] ?? Sparkles;
  return (
    <div className="relative">
      <Icon size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" aria-hidden />
      <select aria-label="Icon" value={value} onChange={(e) => onChange(e.target.value)} className={`${inputCls} w-28 pl-9`}>
        {ICON_KEYS.map((key) => (
          <option key={key} value={key}>{key}</option>
        ))}
      </select>
    </div>
  );
}
