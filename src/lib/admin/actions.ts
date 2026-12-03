"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/src/lib/db";
import {
  bookings,
  blockedDates,
  rateOverrides,
  properties,
  images,
  admins,
  rooms,
} from "@/src/lib/db/schema";
import { verifySession } from "@/src/lib/auth/session";
import { cookies } from "next/headers";
import { ADMIN_PROPERTY_COOKIE } from "./current";
import { overlapsBooking, isBlocked, toISO, generateRef } from "@/src/lib/db/queries";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";

async function requireAdmin() {
  const session = await verifySession();
  if (!session) throw new Error("Unauthorized");
  return session;
}

// ---------- Bookings ----------

export async function setBookingStatus(bookingId: number, status: string) {
  await requireAdmin();
  const allowed = ["pending", "confirmed", "cancelled", "completed"];
  if (!allowed.includes(status)) throw new Error("Invalid status");
  if (status === "confirmed") {
    const db = getDb();
    const b = db.select().from(bookings).where(eq(bookings.id, bookingId)).all()[0];
    if (b && overlapsBooking(b.propertyId, b.checkIn, b.checkOut, bookingId)) {
      return { ok: false, error: "overlap" };
    }
  }
  getDb()
    .update(bookings)
    .set({ status })
    .where(eq(bookings.id, bookingId))
    .run();
  revalidatePath("/admin/bookings");
  revalidatePath("/admin");
  revalidatePath("/");
  return { ok: true };
}

export async function updateBookingNotes(bookingId: number, notes: string) {
  await requireAdmin();
  getDb()
    .update(bookings)
    .set({ notes: notes.slice(0, 500) })
    .where(eq(bookings.id, bookingId))
    .run();
  revalidatePath("/admin/bookings");
  return { ok: true };
}

export async function setDepositRefunded(bookingId: number, refunded: boolean) {
  await requireAdmin();
  getDb()
    .update(bookings)
    .set({ depositRefunded: refunded })
    .where(eq(bookings.id, bookingId))
    .run();
  revalidatePath("/admin/bookings");
  return { ok: true };
}

// ---------- Blocked dates ----------

export async function toggleBlockedDate(propertyId: number, date: string, reason: string) {
  await requireAdmin();
  const db = getDb();
  const existing = db
    .select()
    .from(blockedDates)
    .where(and(eq(blockedDates.propertyId, propertyId), eq(blockedDates.date, date)))
    .all()[0];
  if (existing) {
    db.delete(blockedDates).where(eq(blockedDates.id, existing.id)).run();
  } else {
    // don't block if an active booking already covers the date
    const active = db
      .select()
      .from(bookings)
      .where(eq(bookings.propertyId, propertyId))
      .all()
      .filter(
        (b) =>
          (b.status === "confirmed" || b.status === "pending") &&
          b.checkIn <= date &&
          b.checkOut > date
      );
    if (active.length > 0) return { ok: false, error: "has_booking" };
    db.insert(blockedDates)
      .values({ propertyId, date, reason: reason.slice(0, 100) })
      .run();
  }
  revalidatePath("/admin/calendar");
  revalidatePath("/");
  return { ok: true };
}

// ---------- Rates ----------

export async function setBaseRates(propertyId: number, baseRate: number, weekendRate: number) {
  await requireAdmin();
  getDb()
    .update(properties)
    .set({ baseRate, weekendRate })
    .where(eq(properties.id, propertyId))
    .run();
  revalidatePath("/admin/rates");
  revalidatePath("/");
  return { ok: true };
}

export async function addRateOverride(
  propertyId: number,
  startDate: string,
  endDate: string,
  rate: number,
  label: string
) {
  await requireAdmin();
  if (startDate > endDate) return { ok: false, error: "invalid_range" };
  getDb()
    .insert(rateOverrides)
    .values({ propertyId, startDate, endDate, rate, label: label.slice(0, 100) })
    .run();
  revalidatePath("/admin/rates");
  revalidatePath("/");
  return { ok: true };
}

export async function deleteRateOverride(id: number) {
  await requireAdmin();
  getDb().delete(rateOverrides).where(eq(rateOverrides.id, id)).run();
  revalidatePath("/admin/rates");
  revalidatePath("/");
  return { ok: true };
}

// ---------- Property content ----------

export async function updatePropertyContent(
  propertyId: number,
  fields: {
    name: string;
    descriptionBm: string;
    descriptionEn: string;
    address: string;
    contacts: string;
    rules: string;
    amenities: string;
    maxGuests: number;
    checkInTime: string;
    checkOutTime: string;
    deposit: number;
    shortName: string;
    kind: string;
    area: string;
    taglineBm: string;
    taglineEn: string;
    nearby: string;
  }
) {
  await requireAdmin();
  getDb()
    .update(properties)
    .set({
      name: fields.name.slice(0, 200),
      descriptionBm: fields.descriptionBm.slice(0, 2000),
      descriptionEn: fields.descriptionEn.slice(0, 2000),
      address: fields.address.slice(0, 300),
      contacts: fields.contacts,
      rules: fields.rules,
      amenities: fields.amenities,
      maxGuests: fields.maxGuests,
      checkInTime: fields.checkInTime,
      checkOutTime: fields.checkOutTime,
      deposit: fields.deposit,
      shortName: fields.shortName.slice(0, 60),
      kind: fields.kind === "condo" ? "condo" : "house",
      area: fields.area.slice(0, 120),
      taglineBm: fields.taglineBm.slice(0, 120),
      taglineEn: fields.taglineEn.slice(0, 120),
      nearby: fields.nearby,
    })
    .where(eq(properties.id, propertyId))
    .run();
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
  return { ok: true };
}

// ---------- Gallery ----------

export async function uploadImage(
  propertyId: number,
  roomId: number | null,
  caption: string,
  file: File
) {
  await requireAdmin();
  if (!file.type.startsWith("image/")) return { ok: false, error: "not_image" };
  if (file.size > 8 * 1024 * 1024) return { ok: false, error: "too_large" };

  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  fs.mkdirSync(uploadsDir, { recursive: true });
  const ext = (file.name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const safeExt = ["jpg", "jpeg", "png", "webp", "avif", "gif"].includes(ext) ? ext : "jpg";
  const name = `img-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(path.join(uploadsDir, name), buffer);

  const db = getDb();
  const maxSort =
    db
      .select()
      .from(images)
      .where(eq(images.propertyId, propertyId))
      .all()
      .reduce((m, i) => Math.max(m, i.sort), -1) ?? -1;

  db.insert(images)
    .values({
      propertyId,
      roomId,
      path: `/uploads/${name}`,
      caption: caption.slice(0, 100),
      sort: maxSort + 1,
    })
    .run();
  revalidatePath("/admin/gallery");
  revalidatePath("/");
  return { ok: true, path: `/uploads/${name}` };
}

export async function deleteImage(id: number) {
  await requireAdmin();
  const db = getDb();
  const row = db.select().from(images).where(eq(images.id, id)).all()[0];
  if (row) {
    if (row.path.startsWith("/uploads/")) {
      const fp = path.join(process.cwd(), "public", row.path);
      if (fs.existsSync(fp)) fs.unlinkSync(fp);
    }
    db.delete(images).where(eq(images.id, id)).run();
  }
  revalidatePath("/admin/gallery");
  revalidatePath("/");
  return { ok: true };
}

export async function setImageOrder(id: number, newSort: number, roomId: number | null, caption: string) {
  await requireAdmin();
  getDb()
    .update(images)
    .set({ sort: newSort, roomId, caption: caption.slice(0, 100) })
    .where(eq(images.id, id))
    .run();
  revalidatePath("/admin/gallery");
  revalidatePath("/");
  return { ok: true };
}

// ---------- Admin password ----------

export async function changeAdminPassword(username: string, newPassword: string) {
  await requireAdmin();
  if (newPassword.length < 6) return { ok: false, error: "too_short" };
  const hash = bcrypt.hashSync(newPassword, 10);
  getDb().update(admins).set({ passwordHash: hash }).where(eq(admins.username, username)).run();
  return { ok: true };
}

// ---------- Manual bookings (WhatsApp / phone / walk-in) ----------

export async function createManualBooking(input: {
  propertyId: number;
  guestName: string;
  phone: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  total: number;
  notes: string;
  status: "pending" | "confirmed";
}) {
  await requireAdmin();
  const re = /^\d{4}-\d{2}-\d{2}$/;
  if (!re.test(input.checkIn) || !re.test(input.checkOut) || input.checkIn >= input.checkOut) {
    return { ok: false, error: "Check-out must be after check-in." };
  }
  if (!input.guestName.trim()) return { ok: false, error: "Add the guest's name." };
  if (overlapsBooking(input.propertyId, input.checkIn, input.checkOut)) {
    return { ok: false, error: "Those dates overlap another active booking." };
  }
  if (isBlocked(input.propertyId, input.checkIn, input.checkOut).length > 0) {
    return { ok: false, error: "Some of those dates are blocked. Unblock them in Calendar first." };
  }
  const db = getDb();
  const prop = db.select().from(properties).where(eq(properties.id, input.propertyId)).all()[0];
  const ref = generateRef();
  db.insert(bookings)
    .values({
      ref,
      propertyId: input.propertyId,
      guestName: input.guestName.trim().slice(0, 100),
      phone: input.phone.trim().slice(0, 30),
      checkIn: input.checkIn,
      checkOut: input.checkOut,
      guests: Math.max(1, Math.min(20, Math.round(input.guests))),
      total: Math.max(0, Math.round(input.total)),
      deposit: prop?.deposit ?? 0,
      status: input.status,
      notes: input.notes.slice(0, 500),
    })
    .run();
  revalidatePath("/admin", "layout");
  revalidatePath("/");
  return { ok: true, ref };
}

// ---------- Block a range ----------

export async function blockRange(propertyId: number, start: string, end: string, reason: string) {
  await requireAdmin();
  if (!start || !end || start > end) return { ok: false, error: "End date must be on or after start date.", skipped: 0 };
  const db = getDb();
  const active = db
    .select()
    .from(bookings)
    .where(eq(bookings.propertyId, propertyId))
    .all()
    .filter((b) => b.status === "confirmed" || b.status === "pending");
  const existing = new Set(
    db.select().from(blockedDates).where(eq(blockedDates.propertyId, propertyId)).all().map((b) => b.date)
  );
  let skipped = 0;
  const [y, m, d] = start.split("-").map(Number);
  for (let cur = new Date(y, m - 1, d); toISO(cur) <= end; cur.setDate(cur.getDate() + 1)) {
    const iso = toISO(cur);
    if (existing.has(iso)) continue;
    if (active.some((b) => b.checkIn <= iso && b.checkOut > iso)) {
      skipped++;
      continue;
    }
    db.insert(blockedDates).values({ propertyId, date: iso, reason: reason.slice(0, 100) }).run();
  }
  revalidatePath("/admin/calendar");
  revalidatePath("/");
  return { ok: true, skipped };
}

// ---------- Photos: caption / room / order ----------

export async function updateImage(id: number, fields: { caption: string; roomId: number | null }) {
  await requireAdmin();
  getDb()
    .update(images)
    .set({ caption: fields.caption.slice(0, 100), roomId: fields.roomId })
    .where(eq(images.id, id))
    .run();
  revalidatePath("/admin/gallery");
  revalidatePath("/");
  return { ok: true };
}

export async function moveImage(propertyId: number, id: number, dir: -1 | 1) {
  await requireAdmin();
  const db = getDb();
  const rows = db
    .select()
    .from(images)
    .where(eq(images.propertyId, propertyId))
    .all()
    .sort((a, b) => a.sort - b.sort || a.id - b.id);
  const i = rows.findIndex((r) => r.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= rows.length) return { ok: true };
  [rows[i], rows[j]] = [rows[j], rows[i]];
  rows.forEach((r, idx) => db.update(images).set({ sort: idx }).where(eq(images.id, r.id)).run());
  revalidatePath("/admin/gallery");
  revalidatePath("/");
  return { ok: true };
}

// ---------- Which stay is being managed ----------

export async function switchAdminProperty(propertyId: number) {
  await requireAdmin();
  const exists = getDb().select().from(properties).where(eq(properties.id, propertyId)).all()[0];
  if (!exists) return { ok: false };
  (await cookies()).set(ADMIN_PROPERTY_COOKIE, String(propertyId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/admin",
    maxAge: 60 * 60 * 24 * 365,
  });
  revalidatePath("/admin", "layout");
  return { ok: true };
}

// ---------- Rooms ----------

export async function saveRooms(
  propertyId: number,
  list: { id?: number; name: string; nameEn: string; bed: string; hasAircond: boolean; hasFan: boolean }[]
) {
  await requireAdmin();
  const db = getDb();
  const existing = db.select().from(rooms).where(eq(rooms.propertyId, propertyId)).all();
  const keep = new Set(list.map((r) => r.id).filter(Boolean));
  for (const r of existing) {
    if (keep.has(r.id)) continue;
    // untag photos before removing the room
    db.update(images).set({ roomId: null }).where(eq(images.roomId, r.id)).run();
    db.delete(rooms).where(eq(rooms.id, r.id)).run();
  }
  list.forEach((r, sort) => {
    const values = {
      name: r.name.slice(0, 60),
      nameEn: r.nameEn.slice(0, 60),
      bed: r.bed.slice(0, 80),
      hasAircond: r.hasAircond,
      hasFan: r.hasFan,
      sort,
    };
    if (r.id && existing.some((e) => e.id === r.id)) {
      db.update(rooms).set(values).where(eq(rooms.id, r.id)).run();
    } else {
      db.insert(rooms).values({ propertyId, ...values }).run();
    }
  });
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
  return { ok: true };
}
