import { and, eq, gte, lte, ne, or, desc, asc } from "drizzle-orm";
import { getDb } from "./index";
import {
  properties,
  rooms,
  images,
  rateOverrides,
  blockedDates,
  bookings,
} from "./schema";
import type {
  Property,
  Room,
  ImageRow,
  RateOverride,
  BlockedDate,
  Booking,
} from "./schema";

export type PropertyData = {
  property: Property;
  rooms: Room[];
  images: ImageRow[];
  rateOverrides: RateOverride[];
  blockedDates: BlockedDate[];
  contacts: { name: string; phone: string }[];
  rules: { icon: string; bm: string; en: string }[];
  amenities: { icon: string; category: string; bm: string; en: string }[];
  nearby: { bm: string; en: string; dist: string }[];
};

function safeParse<T>(json: string, fallback: T): T {
  try {
    return JSON.parse(json) as T;
  } catch {
    return fallback;
  }
}

export function getDefaultProperty(): PropertyData | null {
  const db = getDb();
  const property = db.select().from(properties).orderBy(asc(properties.id)).all()[0];
  if (!property) return null;
  return getPropertyBySlug(property.slug);
}

export function getPropertyBySlug(slug: string): PropertyData | null {
  const db = getDb();
  const property = db.select().from(properties).where(eq(properties.slug, slug)).all()[0];
  if (!property) return null;
  return {
    property,
    rooms: db.select().from(rooms).where(eq(rooms.propertyId, property.id)).orderBy(asc(rooms.sort)).all(),
    images: db.select().from(images).where(eq(images.propertyId, property.id)).orderBy(asc(images.sort)).all(),
    rateOverrides: db.select().from(rateOverrides).where(eq(rateOverrides.propertyId, property.id)).all(),
    blockedDates: db.select().from(blockedDates).where(eq(blockedDates.propertyId, property.id)).all(),
    contacts: safeParse(property.contacts, [] as { name: string; phone: string }[]),
    rules: safeParse(property.rules, [] as { icon: string; bm: string; en: string }[]),
    amenities: safeParse(property.amenities, [] as { icon: string; category: string; bm: string; en: string }[]),
    nearby: safeParse(property.nearby, [] as { bm: string; en: string; dist: string }[]),
  };
}

export function getAllProperties(): PropertyData[] {
  const db = getDb();
  return db
    .select()
    .from(properties)
    .orderBy(asc(properties.id))
    .all()
    .map((p) => getPropertyBySlug(p.slug)!)
    .filter(Boolean);
}

export function getPropertyById(id: number): PropertyData | null {
  const db = getDb();
  const p = db.select().from(properties).where(eq(properties.id, id)).all()[0];
  return p ? getPropertyBySlug(p.slug) : null;
}

/** All dates taken by confirmed or pending bookings or explicitly blocked. */
export function getUnavailableDates(propertyId: number): string[] {
  const db = getDb();
  const active = db
    .select()
    .from(bookings)
    .where(
      and(
        eq(bookings.propertyId, propertyId),
        or(eq(bookings.status, "confirmed"), eq(bookings.status, "pending"))
      )
    )
    .all();
  const blocked = db
    .select()
    .from(blockedDates)
    .where(eq(blockedDates.propertyId, propertyId))
    .all();

  const dates = new Set<string>();
  for (const b of active) {
    // check-out day is free for a new check-in
    for (let d = new Date(b.checkIn); d < new Date(b.checkOut); d.setDate(d.getDate() + 1)) {
      dates.add(toISO(d));
    }
  }
  for (const bl of blocked) dates.add(bl.date);
  return [...dates];
}

export function getRateForDate(
  property: Property,
  overrides: RateOverride[],
  date: Date
): number {
  const iso = toISO(date);
  for (const o of overrides) {
    if (iso >= o.startDate && iso <= o.endDate) return o.rate;
  }
  const day = date.getDay();
  if (day === 5 || day === 6) return property.weekendRate; // Jumaat/Sabtu (Fri/Sat nights)
  return property.baseRate;
}

export function priceBreakdown(
  property: Property,
  overrides: RateOverride[],
  checkIn: string,
  checkOut: string
): { nights: number; rates: { date: string; rate: number }[]; total: number } {
  const rates: { date: string; rate: number }[] = [];
  for (let d = new Date(checkIn); d < new Date(checkOut); d.setDate(d.getDate() + 1)) {
    rates.push({ date: toISO(d), rate: getRateForDate(property, overrides, d) });
  }
  return {
    nights: rates.length,
    rates,
    total: rates.reduce((s, r) => s + r.rate, 0),
  };
}

export function overlapsBooking(
  propertyId: number,
  checkIn: string,
  checkOut: string,
  excludeBookingId?: number
): boolean {
  const db = getDb();
  const rows = db
    .select()
    .from(bookings)
    .where(
      and(
        eq(bookings.propertyId, propertyId),
        or(eq(bookings.status, "confirmed"), eq(bookings.status, "pending")),
        excludeBookingId ? ne(bookings.id, excludeBookingId) : undefined
      )
    )
    .all();
  // Overlap if existing checkIn < new checkOut AND existing checkOut > new checkIn
  return rows.some((b) => b.checkIn < checkOut && b.checkOut > checkIn);
}

export function isBlocked(propertyId: number, checkIn: string, checkOut: string): string[] {
  const db = getDb();
  const blocked = db
    .select()
    .from(blockedDates)
    .where(eq(blockedDates.propertyId, propertyId))
    .all();
  const hits: string[] = [];
  for (let d = new Date(checkIn); d < new Date(checkOut); d.setDate(d.getDate() + 1)) {
    const iso = toISO(d);
    if (blocked.some((b) => b.date === iso)) hits.push(iso);
  }
  return hits;
}

export function generateRef(): string {
  const db = getDb();
  const now = new Date();
  const y = String(now.getFullYear()).slice(2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const prefix = `JH-${y}${m}-`;
  const existing = db.select().from(bookings).all().filter((b) => b.ref.startsWith(prefix));
  let n = existing.length + 1;
  let ref = `${prefix}${String(n).padStart(4, "0")}`;
  while (existing.some((b) => b.ref === ref)) {
    n++;
    ref = `${prefix}${String(n).padStart(4, "0")}`;
  }
  return ref;
}

export function getBookings(propertyId?: number): Booking[] {
  const db = getDb();
  const q = db.select().from(bookings);
  const rows = propertyId
    ? q.where(eq(bookings.propertyId, propertyId)).orderBy(desc(bookings.createdAt)).all()
    : q.orderBy(desc(bookings.createdAt)).all();
  return rows;
}

export function getUpcomingBookings(propertyId: number): Booking[] {
  const db = getDb();
  const today = toISO(new Date());
  return db
    .select()
    .from(bookings)
    .where(
      and(
        eq(bookings.propertyId, propertyId),
        gte(bookings.checkIn, today),
        or(
          eq(bookings.status, "confirmed"),
          eq(bookings.status, "pending")
        )
      )
    )
    .orderBy(asc(bookings.checkIn))
    .all();
}

export function getMonthlyStats(propertyId: number, year: number, month: number) {
  const db = getDb();
  const start = `${year}-${String(month).padStart(2, "0")}-01`;
  const lastDay = new Date(year, month, 0).getDate();
  const end = `${year}-${String(month).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
  const rows = db
    .select()
    .from(bookings)
    .where(
      and(
        eq(bookings.propertyId, propertyId),
        or(
          and(gte(bookings.checkIn, start), lte(bookings.checkIn, end)),
          and(lte(bookings.checkIn, end), gte(bookings.checkOut, start))
        )
      )
    )
    .all();
  const confirmed = rows.filter((r) => r.status === "confirmed" || r.status === "completed");
  const nightsInMonth = (b: Booking) => {
    const inS = new Date(Math.max(new Date(b.checkIn).getTime(), new Date(start).getTime()));
    const outE = new Date(Math.min(new Date(b.checkOut).getTime(), new Date(end).getTime() + 86400000));
    return Math.max(0, Math.round((outE.getTime() - inS.getTime()) / 86400000));
  };
  const nights = confirmed.reduce((s, b) => s + nightsInMonth(b), 0);
  const revenue = confirmed.reduce((s, b) => s + b.total, 0);
  const days = lastDay;
  return {
    nights,
    occupancy: Math.round((nights / days) * 100),
    revenue,
    pending: rows.filter((r) => r.status === "pending").length,
  };
}

export function toISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
