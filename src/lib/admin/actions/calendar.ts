"use server";

import { and, eq } from "drizzle-orm";
import { getDb } from "@/src/lib/db";
import { blockedDates } from "@/src/lib/db/schema";
import { getActiveBookings } from "@/src/lib/db/bookings";
import { covers } from "@/src/lib/bookings";
import { eachDay } from "@/src/lib/dates";
import { refresh, requireAdmin } from "../guard";

export async function toggleBlockedDate(propertyId: number, date: string, reason: string) {
  await requireAdmin();
  const db = getDb();
  const [existing] = await db
    .select()
    .from(blockedDates)
    .where(and(eq(blockedDates.propertyId, propertyId), eq(blockedDates.date, date)))
    .limit(1);

  if (existing) {
    await db.delete(blockedDates).where(eq(blockedDates.id, existing.id));
  } else {
    const booked = (await getActiveBookings(propertyId)).some((b) => covers(b, date));
    if (booked) return { ok: false, error: "has_booking" };
    await db.insert(blockedDates).values({ propertyId, date, reason: reason.slice(0, 100) });
  }
  refresh("/admin/calendar", "/");
  return { ok: true };
}

export async function blockRange(propertyId: number, start: string, end: string, reason: string) {
  await requireAdmin();
  if (!start || !end || start > end) return { ok: false, error: "End date must be on or after start date.", skipped: 0 };

  const db = getDb();
  const active = await getActiveBookings(propertyId);
  const alreadyBlocked = new Set(
    (await db.select({ date: blockedDates.date }).from(blockedDates).where(eq(blockedDates.propertyId, propertyId))).map(
      (b) => b.date
    )
  );

  let skipped = 0;
  const toAdd: { propertyId: number; date: string; reason: string }[] = [];
  for (const date of eachDay(start, end)) {
    if (alreadyBlocked.has(date)) continue;
    if (active.some((b) => covers(b, date))) {
      skipped++;
      continue;
    }
    toAdd.push({ propertyId, date, reason: reason.slice(0, 100) });
  }
  if (toAdd.length > 0) await db.insert(blockedDates).values(toAdd);
  refresh("/admin/calendar", "/");
  return { ok: true, skipped };
}
