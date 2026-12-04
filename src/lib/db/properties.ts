import { asc, eq, inArray } from "drizzle-orm";
import { cache } from "react";
import { getDb } from "./index";
import { blockedDates, images, properties, rateOverrides, rooms } from "./schema";
import type { BlockedDate, ImageRow, Property, RateOverride, Room } from "./schema";

export type Contact = { name: string; phone: string };
export type Rule = { icon: string; bm: string; en: string };
export type Amenity = { icon: string; category: string; bm: string; en: string };
export type NearbyPlace = { bm: string; en: string; dist: string };

export type PropertyData = {
  property: Property;
  rooms: Room[];
  images: ImageRow[];
  rateOverrides: RateOverride[];
  blockedDates: BlockedDate[];
  contacts: Contact[];
  rules: Rule[];
  amenities: Amenity[];
  nearby: NearbyPlace[];
};

function parseList<T>(json: string): T[] {
  try {
    const value = JSON.parse(json);
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

async function withDetails(rows: Property[]): Promise<PropertyData[]> {
  if (rows.length === 0) return [];
  const db = getDb();
  const ids = rows.map((p) => p.id);
  const [roomRows, imageRows, rateRows, blockRows] = await Promise.all([
    db.select().from(rooms).where(inArray(rooms.propertyId, ids)).orderBy(asc(rooms.sort), asc(rooms.id)),
    db.select().from(images).where(inArray(images.propertyId, ids)).orderBy(asc(images.sort), asc(images.id)),
    db.select().from(rateOverrides).where(inArray(rateOverrides.propertyId, ids)).orderBy(asc(rateOverrides.id)),
    db.select().from(blockedDates).where(inArray(blockedDates.propertyId, ids)).orderBy(asc(blockedDates.date)),
  ]);
  return rows.map((property) => {
    const own = <T extends { propertyId: number }>(list: T[]) => list.filter((r) => r.propertyId === property.id);
    return {
      property,
      rooms: own(roomRows),
      images: own(imageRows),
      rateOverrides: own(rateRows),
      blockedDates: own(blockRows),
      contacts: parseList<Contact>(property.contacts),
      rules: parseList<Rule>(property.rules),
      amenities: parseList<Amenity>(property.amenities),
      nearby: parseList<NearbyPlace>(property.nearby),
    };
  });
}

async function first(rows: Property[]): Promise<PropertyData | null> {
  const [data] = await withDetails(rows.slice(0, 1));
  return data ?? null;
}

export async function getDefaultProperty(): Promise<PropertyData | null> {
  return first(await getDb().select().from(properties).orderBy(asc(properties.id)).limit(1));
}

export async function getPropertyById(id: number): Promise<PropertyData | null> {
  return first(await getDb().select().from(properties).where(eq(properties.id, id)).limit(1));
}

export const getPropertyBySlug = cache(async (slug: string): Promise<PropertyData | null> => {
  return first(await getDb().select().from(properties).where(eq(properties.slug, slug)).limit(1));
});

export const getAllProperties = cache(async (): Promise<PropertyData[]> => {
  return withDetails(await getDb().select().from(properties).orderBy(asc(properties.id)));
});
