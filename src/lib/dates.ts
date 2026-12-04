const DAY_MS = 86_400_000;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function isISODate(value: unknown): value is string {
  return typeof value === "string" && ISO_DATE.test(value) && !Number.isNaN(Date.parse(value));
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseISODate(value: string): Date {
  const [y, m, d] = value.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function startOfToday(): Date {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  return Math.round((parseISODate(checkOut).getTime() - parseISODate(checkIn).getTime()) / DAY_MS);
}

export function eachNight(checkIn: string, checkOut: string): string[] {
  const nights: string[] = [];
  const end = parseISODate(checkOut);
  for (let d = parseISODate(checkIn); d < end; d = addDays(d, 1)) nights.push(toISODate(d));
  return nights;
}

export function eachDay(from: string, to: string): string[] {
  return eachNight(from, toISODate(addDays(parseISODate(to), 1)));
}

const EN_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const EN_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const BM_MONTHS = ["Jan", "Feb", "Mac", "Apr", "Mei", "Jun", "Jul", "Ogo", "Sep", "Okt", "Nov", "Dis"];

export function shortDate(value: string, withWeekday = true): string {
  const date = parseISODate(value);
  const day = `${date.getDate()} ${EN_MONTHS[date.getMonth()]}`;
  return withWeekday ? `${EN_DAYS[date.getDay()]} ${day}` : day;
}

export function malayDate(value: string): string {
  const date = parseISODate(value);
  return `${date.getDate()} ${BM_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}
