import { eachNight, parseISODate, toISODate } from "./dates";

export type RateRules = {
  baseRate: number;
  weekendRate: number;
  overrides: { startDate: string; endDate: string; rate: number }[];
};

export function rulesFor(
  property: { baseRate: number; weekendRate: number },
  overrides: RateRules["overrides"]
): RateRules {
  return { baseRate: property.baseRate, weekendRate: property.weekendRate, overrides };
}

export function rateFor(rules: RateRules, date: Date): number {
  const key = toISODate(date);
  const override = rules.overrides.find((o) => key >= o.startDate && key <= o.endDate);
  if (override) return override.rate;
  const weekday = date.getDay();
  return weekday === 5 || weekday === 6 ? rules.weekendRate : rules.baseRate;
}

export type Quote = { nights: { date: string; rate: number }[]; total: number };

export function quote(rules: RateRules, checkIn: string, checkOut: string): Quote {
  const nights = eachNight(checkIn, checkOut).map((date) => ({ date, rate: rateFor(rules, parseISODate(date)) }));
  return { nights, total: nights.reduce((sum, n) => sum + n.rate, 0) };
}
