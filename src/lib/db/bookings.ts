import { and, desc, eq, gt, inArray, like, lt, ne } from "drizzle-orm";
import { getDb } from "./index";
import { blockedDates, bookings } from "./schema";
import type { Booking } from "./schema";
import { ACTIVE_STATUSES } from "@/src/lib/bookings";
import { eachNight } from "@/src/lib/dates";

const isActiveRow = inArray(bookings.status, ACTIVE_STATUSES);

export async function getBookings(propertyId: number): Promise<Booking[]> {
  return getDb().select().from(bookings).where(eq(bookings.propertyId, propertyId)).orderBy(desc(bookings.createdAt));
}

export async function getActiveBookings(propertyId: number): Promise<Booking[]> {
  return getDb().select().from(bookings).where(and(eq(bookings.propertyId, propertyId), isActiveRow));
}

export async function getBookingById(id: number): Promise<Booking | null> {
  if (!Number.isInteger(id)) return null;
  const [row] = await getDb().select().from(bookings).where(eq(bookings.id, id)).limit(1);
  return row ?? null;
}

export async function getUnavailableDates(propertyId: number): Promise<string[]> {
  const [active, blocked] = await Promise.all([
    getActiveBookings(propertyId),
    getDb().select({ date: blockedDates.date }).from(blockedDates).where(eq(blockedDates.propertyId, propertyId)),
  ]);
  const dates = new Set(blocked.map((b) => b.date));
  for (const booking of active) for (const night of eachNight(booking.checkIn, booking.checkOut)) dates.add(night);
  return [...dates];
}

export async function overlapsBooking(
  propertyId: number,
  checkIn: string,
  checkOut: string,
  excludeBookingId?: number
): Promise<boolean> {
  const rows = await getDb()
    .select({ id: bookings.id })
    .from(bookings)
    .where(
      and(
        eq(bookings.propertyId, propertyId),
        isActiveRow,
        excludeBookingId ? ne(bookings.id, excludeBookingId) : undefined,
        lt(bookings.checkIn, checkOut),
        gt(bookings.checkOut, checkIn)
      )
    )
    .limit(1);
  return rows.length > 0;
}

export async function hasBlockedNight(propertyId: number, checkIn: string, checkOut: string): Promise<boolean> {
  const nights = eachNight(checkIn, checkOut);
  if (nights.length === 0) return false;
  const rows = await getDb()
    .select({ id: blockedDates.id })
    .from(blockedDates)
    .where(and(eq(blockedDates.propertyId, propertyId), inArray(blockedDates.date, nights)))
    .limit(1);
  return rows.length > 0;
}

export async function nextBookingRef(): Promise<string> {
  const now = new Date();
  const prefix = `JH-${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, "0")}-`;
  const taken = new Set(
    (await getDb().select({ ref: bookings.ref }).from(bookings).where(like(bookings.ref, `${prefix}%`))).map((b) => b.ref)
  );
  for (let n = taken.size + 1; ; n++) {
    const ref = `${prefix}${String(n).padStart(4, "0")}`;
    if (!taken.has(ref)) return ref;
  }
}
