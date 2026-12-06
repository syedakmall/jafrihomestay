import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getAllProperties } from "@/src/lib/db/properties";
import { bookingHref, stayHref } from "@/src/lib/property";
import { siteUrl } from "@/src/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const base = siteUrl();
  const stays = (await getAllProperties()).map((s) => s.property);
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    ...stays.map((p) => ({ url: `${base}${stayHref(p)}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...stays.map((p) => ({ url: `${base}${bookingHref(p)}`, changeFrequency: "daily" as const, priority: 0.6 })),
  ];
}
