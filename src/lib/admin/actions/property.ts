"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb } from "@/src/lib/db";
import { images, properties, rooms } from "@/src/lib/db/schema";
import type { Amenity, Contact, NearbyPlace, Rule } from "@/src/lib/db/properties";
import { ADMIN_PROPERTY_COOKIE } from "../current";
import { refreshEverything, requireAdmin } from "../guard";

export type PropertyContent = {
  name: string;
  shortName: string;
  kind: string;
  area: string;
  taglineBm: string;
  taglineEn: string;
  address: string;
  descriptionBm: string;
  descriptionEn: string;
  maxGuests: number;
  checkInTime: string;
  checkOutTime: string;
  deposit: number;
  contacts: Contact[];
  rules: Rule[];
  amenities: Amenity[];
  nearby: NearbyPlace[];
};

export type RoomInput = { id?: number; name: string; nameEn: string; bed: string; hasAircond: boolean; hasFan: boolean };

const hasText = (item: { bm: string; en: string }) => Boolean(item.bm.trim() || item.en.trim());

export async function updatePropertyContent(propertyId: number, content: PropertyContent) {
  await requireAdmin();
  await getDb()
    .update(properties)
    .set({
      name: content.name.slice(0, 200),
      shortName: content.shortName.slice(0, 60),
      kind: content.kind === "condo" ? "condo" : "house",
      area: content.area.slice(0, 120),
      taglineBm: content.taglineBm.slice(0, 120),
      taglineEn: content.taglineEn.slice(0, 120),
      address: content.address.slice(0, 300),
      descriptionBm: content.descriptionBm.slice(0, 2000),
      descriptionEn: content.descriptionEn.slice(0, 2000),
      maxGuests: Number(content.maxGuests),
      checkInTime: content.checkInTime,
      checkOutTime: content.checkOutTime,
      deposit: Number(content.deposit),
      contacts: JSON.stringify(content.contacts.filter((c) => c.phone.trim())),
      rules: JSON.stringify(content.rules.filter(hasText)),
      amenities: JSON.stringify(content.amenities.filter(hasText)),
      nearby: JSON.stringify(content.nearby.filter(hasText)),
    })
    .where(eq(properties.id, propertyId));
  refreshEverything();
  return { ok: true };
}

export async function saveRooms(propertyId: number, list: RoomInput[]) {
  await requireAdmin();
  await getDb().transaction(async (tx) => {
    const existing = await tx.select().from(rooms).where(eq(rooms.propertyId, propertyId));
    const kept = new Set(list.map((r) => r.id).filter(Boolean));
    for (const room of existing) {
      if (kept.has(room.id)) continue;
      await tx.update(images).set({ roomId: null }).where(eq(images.roomId, room.id));
      await tx.delete(rooms).where(eq(rooms.id, room.id));
    }
    for (const [sort, room] of list.entries()) {
      const values = {
        name: room.name.slice(0, 60),
        nameEn: room.nameEn.slice(0, 60),
        bed: room.bed.slice(0, 80),
        hasAircond: room.hasAircond,
        hasFan: room.hasFan,
        sort,
      };
      if (room.id && existing.some((e) => e.id === room.id)) {
        await tx.update(rooms).set(values).where(eq(rooms.id, room.id));
      } else {
        await tx.insert(rooms).values({ propertyId, ...values });
      }
    }
  });
  refreshEverything();
  return { ok: true };
}

export async function switchAdminProperty(propertyId: number) {
  await requireAdmin();
  const [exists] = await getDb().select({ id: properties.id }).from(properties).where(eq(properties.id, propertyId)).limit(1);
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
