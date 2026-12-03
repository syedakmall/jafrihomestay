/** Pure date/price helpers, safe for client and server. */

export type RateRules = {
  baseRate: number;
  weekendRate: number;
  overrides: { startDate: string; endDate: string; rate: number; label?: string }[];
};

export function iso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function fromISO(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export function nightsBetween(a: Date, b: Date): number {
  return Math.round((fromISO(iso(b)).getTime() - fromISO(iso(a)).getTime()) / 86400000);
}

/** Price for the night that starts on `d`. Fri and Sat nights use the weekend rate. */
export function rateFor(rules: RateRules, d: Date): { rate: number; label?: string } {
  const key = iso(d);
  for (const o of rules.overrides) {
    if (key >= o.startDate && key <= o.endDate) return { rate: o.rate, label: o.label };
  }
  const day = d.getDay();
  return { rate: day === 5 || day === 6 ? rules.weekendRate : rules.baseRate };
}

export function quote(rules: RateRules, from: Date, to: Date) {
  const nights: { date: string; rate: number }[] = [];
  for (let d = new Date(from); d < to; d = addDays(d, 1)) {
    nights.push({ date: iso(d), rate: rateFor(rules, d).rate });
  }
  return { nights, total: nights.reduce((s, n) => s + n.rate, 0) };
}
