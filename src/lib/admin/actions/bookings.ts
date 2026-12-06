"use server";

import { eq } from "drizzle-orm";
import { getDb } from "@/src/lib/db";
import { bookings, properties } from "@/src/lib/db/schema";
import { getBookingById, hasBlockedNight, nextBookingRef, overlapsBooking } from "@/src/lib/db/bookings";
import { BOOKING_STATUSES, MAX_GUESTS, type BookingStatus } from "@/src/lib/bookings";
import { isISODate, todayISO } from "@/src/lib/dates";
import { deleteUpload, saveUpload, uploadError } from "@/src/lib/uploads";
import { refresh, refreshEverything, requireAdmin } from "../guard";

export async function setBookingStatus(bookingId: number, status: string) {
  await requireAdmin();
  if (!BOOKING_STATUSES.includes(status as BookingStatus)) throw new Error("Invalid status");
  if (status === "confirmed") {
    const booking = await getBookingById(bookingId);
    if (booking && (await overlapsBooking(booking.propertyId, booking.checkIn, booking.checkOut, bookingId))) {
      return { ok: false, error: "overlap" };
    }
  }
  await getDb().update(bookings).set({ status }).where(eq(bookings.id, bookingId));
  refresh("/admin/bookings", "/admin", "/");
  return { ok: true };
}

export async function updateBookingNotes(bookingId: number, notes: string) {
  await requireAdmin();
  await getDb().update(bookings).set({ notes: notes.slice(0, 500) }).where(eq(bookings.id, bookingId));
  refresh("/admin/bookings");
  return { ok: true };
}

export async function setDepositPaid(bookingId: number, paid: boolean) {
  await requireAdmin();
  await getDb()
    .update(bookings)
    .set({ depositPaid: paid, depositPaidAt: paid ? todayISO() : "" })
    .where(eq(bookings.id, bookingId));
  refresh("/admin/bookings");
  return { ok: true };
}

export async function setDepositRefunded(bookingId: number, refunded: boolean) {
  await requireAdmin();
  await getDb().update(bookings).set({ depositRefunded: refunded }).where(eq(bookings.id, bookingId));
  refresh("/admin/bookings");
  return { ok: true };
}

export async function uploadBookingReceipt(bookingId: number, file: File) {
  await requireAdmin();
  const error = uploadError(file);
  if (error) return { ok: false as const, error };

  const booking = await getBookingById(bookingId);
  if (!booking) return { ok: false as const, error: "not_found" };

  const receiptPath = await saveUpload(file, `receipt-${bookingId}`);
  await getDb().update(bookings).set({ receiptPath }).where(eq(bookings.id, bookingId));
  await deleteUpload(booking.receiptPath);
  refresh("/admin/bookings");
  return { ok: true as const, path: receiptPath };
}

export async function removeBookingReceipt(bookingId: number) {
  await requireAdmin();
  const booking = await getBookingById(bookingId);
  if (booking) await deleteUpload(booking.receiptPath);
  await getDb().update(bookings).set({ receiptPath: "" }).where(eq(bookings.id, bookingId));
  refresh("/admin/bookings");
  return { ok: true as const };
}

export type ManualBookingInput = {
  propertyId: number;
  guestName: string;
  phone: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  total: number;
  notes: string;
  status: "pending" | "confirmed";
  channel?: string;
};

const MANUAL_CHANNELS = ["website", "agoda"];

export async function createManualBooking(input: ManualBookingInput) {
  await requireAdmin();
  if (!isISODate(input.checkIn) || !isISODate(input.checkOut) || input.checkIn >= input.checkOut) {
    return { ok: false, error: "Check-out must be after check-in." };
  }
  if (await overlapsBooking(input.propertyId, input.checkIn, input.checkOut)) {
    return { ok: false, error: "Those dates overlap another active booking." };
  }
  if (await hasBlockedNight(input.propertyId, input.checkIn, input.checkOut)) {
    return { ok: false, error: "Some of those dates are blocked. Unblock them in Calendar first." };
  }

  const channel = MANUAL_CHANNELS.includes(input.channel ?? "") ? input.channel! : "website";
  const db = getDb();
  const [property] = await db.select().from(properties).where(eq(properties.id, input.propertyId)).limit(1);
  const ref = await nextBookingRef();
  await db.insert(bookings).values({
    ref,
    propertyId: input.propertyId,
    guestName: input.guestName.trim().slice(0, 100) || `Guest (${channel})`,
    phone: input.phone.trim().slice(0, 30),
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    guests: Math.max(1, Math.min(MAX_GUESTS, Math.round(input.guests))),
    total: Math.max(0, Math.round(input.total)),
    deposit: property?.deposit ?? 0,
    status: input.status,
    notes: input.notes.slice(0, 500),
    channel,
  });
  refreshEverything();
  return { ok: true, ref };
}
