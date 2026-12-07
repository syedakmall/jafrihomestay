import type { ManualReceiptQuery } from "@/src/lib/receipts";
import { btn, Field, inputCls } from "@/src/components/admin/ui/primitives";

type TextField = { name: keyof ManualReceiptQuery; label: string; placeholder?: string; type?: string; wide?: boolean; required?: boolean; decimal?: boolean };

const FIELDS: TextField[] = [
  { name: "guest", label: "Guest name", placeholder: "Guest name", required: true },
  { name: "phone", label: "Phone (optional)", placeholder: "0123456789" },
  { name: "from", label: "From", type: "date" },
  { name: "to", label: "To", type: "date" },
  { name: "item", label: "Item (optional)", placeholder: "Extra night, damage, lost key", wide: true },
  { name: "amount", label: "Amount (RM)", placeholder: "180", required: true, decimal: true },
  { name: "note", label: "Note (optional)", placeholder: "Paid cash" },
];

export function ManualReceiptForm({ values, primary }: { values: ManualReceiptQuery; primary: boolean }) {
  return (
    <form method="GET" className="grid gap-4 sm:grid-cols-2">
      {FIELDS.map((f) => (
        <div key={f.name} className={f.wide ? "sm:col-span-2" : ""}>
          <Field label={f.label} htmlFor={`manual-${f.name}`}>
            <input
              id={`manual-${f.name}`}
              name={f.name}
              type={f.type ?? "text"}
              required={f.required}
              inputMode={f.decimal ? "decimal" : undefined}
              defaultValue={values[f.name] ?? ""}
              placeholder={f.placeholder}
              className={inputCls}
            />
          </Field>
        </div>
      ))}
      <div className="sm:col-span-2">
        <button type="submit" className={primary ? btn.primary : btn.secondary}>
          Make receipt
        </button>
      </div>
    </form>
  );
}
