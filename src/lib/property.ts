import type { ImageRow, Property, Room } from "./db/schema";
import type { Locale } from "@/src/i18n/messages";

export function stayName(property: Pick<Property, "shortName" | "name">): string {
  return property.shortName || property.name;
}

export function stayHref(property: Pick<Property, "slug">): string {
  return `/${property.slug}`;
}

export function bookingHref(property: Pick<Property, "slug">): string {
  return `/${property.slug}/book`;
}

export function coverImage(images: ImageRow[]): ImageRow | null {
  return images.find((image) => image.roomId === null) ?? null;
}

export function bedroomCount(rooms: Room[]): number {
  return rooms.filter((room) => room.bed).length;
}

export function description(property: Pick<Property, "descriptionBm" | "descriptionEn">, locale: Locale): string {
  return locale === "bm" ? property.descriptionBm : property.descriptionEn || property.descriptionBm;
}

export function tagline(property: Pick<Property, "taglineBm" | "taglineEn" | "name">, locale: Locale): string {
  return (locale === "bm" ? property.taglineBm : property.taglineEn) || property.name;
}
