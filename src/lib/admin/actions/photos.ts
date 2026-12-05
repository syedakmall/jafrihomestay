"use server";

import { eq } from "drizzle-orm";
import { getDb } from "@/src/lib/db";
import { images } from "@/src/lib/db/schema";
import { deleteUpload, saveUpload, uploadError } from "@/src/lib/uploads";
import { refresh, requireAdmin } from "../guard";

export async function uploadImage(propertyId: number, roomId: number | null, caption: string, file: File) {
  await requireAdmin();
  const error = uploadError(file);
  if (error) return { ok: false, error };

  const db = getDb();
  const path = await saveUpload(file, "img");
  const rows = await db.select({ sort: images.sort }).from(images).where(eq(images.propertyId, propertyId));
  const sort = rows.reduce((max, r) => Math.max(max, r.sort), -1) + 1;
  await db.insert(images).values({ propertyId, roomId, path, caption: caption.slice(0, 100), sort });
  refresh("/admin/gallery", "/");
  return { ok: true, path };
}

export async function updateImage(id: number, fields: { caption: string; roomId: number | null }) {
  await requireAdmin();
  await getDb()
    .update(images)
    .set({ caption: fields.caption.slice(0, 100), roomId: fields.roomId })
    .where(eq(images.id, id));
  refresh("/admin/gallery", "/");
  return { ok: true };
}

export async function deleteImage(id: number) {
  await requireAdmin();
  const db = getDb();
  const [row] = await db.select().from(images).where(eq(images.id, id)).limit(1);
  if (row) {
    await db.delete(images).where(eq(images.id, id));
    await deleteUpload(row.path);
  }
  refresh("/admin/gallery", "/");
  return { ok: true };
}

export async function moveImage(propertyId: number, id: number, direction: -1 | 1) {
  await requireAdmin();
  const db = getDb();
  const ordered = (await db.select().from(images).where(eq(images.propertyId, propertyId))).sort(
    (a, b) => a.sort - b.sort || a.id - b.id
  );
  const from = ordered.findIndex((r) => r.id === id);
  const to = from + direction;
  if (from < 0 || to < 0 || to >= ordered.length) return { ok: true };

  [ordered[from], ordered[to]] = [ordered[to], ordered[from]];
  await db.transaction(async (tx) => {
    for (const [sort, image] of ordered.entries()) {
      if (image.sort !== sort) await tx.update(images).set({ sort }).where(eq(images.id, image.id));
    }
  });
  refresh("/admin/gallery", "/");
  return { ok: true };
}
