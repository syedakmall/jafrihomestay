import { isISODate, malayDate, nightsBetween, todayISO } from "./dates";

export type ReceiptRow = { item: string; detail: string; amount: string };

export type ManualReceiptQuery = {
  guest?: string;
  phone?: string;
  from?: string;
  to?: string;
  item?: string;
  amount?: string;
  note?: string;
};

export type ManualReceipt = {
  ref: string;
  guest: string;
  phone: string;
  note: string;
  rows: ReceiptRow[];
  total: string;
};

export function money(amount: number): string {
  return `RM${amount.toFixed(2)}`;
}

export function stayDetail(from: string, to: string): string {
  return from === to ? malayDate(from) : `${malayDate(from)} hingga ${malayDate(to)}`;
}

export function manualReceipt(q: ManualReceiptQuery): ManualReceipt | { error: string } | null {
  const guest = q.guest?.trim() ?? "";
  if (!guest && !q.amount) return null;
  const amount = Number(q.amount);
  if (!guest) return { error: "Enter the guest's name." };
  if (!Number.isFinite(amount) || amount <= 0) return { error: "Amount must be a number greater than zero." };

  const today = todayISO();
  const from = isISODate(q.from) ? q.from : today;
  const to = isISODate(q.to) && q.to >= from ? q.to : from;
  const nights = Math.max(1, nightsBetween(from, to));

  return {
    ref: `M-${today.replaceAll("-", "").slice(2)}`,
    guest,
    phone: q.phone?.trim() ?? "",
    note: q.note?.trim() || "Bayaran manual",
    rows: [{ item: q.item?.trim() || `Penginapan, ${nights} malam`, detail: stayDetail(from, to), amount: money(amount) }],
    total: money(amount),
  };
}
