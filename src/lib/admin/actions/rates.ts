"use server";

import { eq } from "drizzle-orm";
import { getDb } from "@/src/lib/db";
import { properties, rateOverrides } from "@/src/lib/db/schema";
import { refresh, requireAdmin } from "../guard";

export async function setBaseRates(propertyId: number, baseRate: number, weekendRate: number) {
  await requireAdmin();
  await getDb().update(properties).set({ baseRate, weekendRate }).where(eq(properties.id, propertyId));
  refresh("/admin/rates", "/");
  return { ok: true };
}

export async function addRateOverride(propertyId: number, startDate: string, endDate: string, rate: number, label: string) {
  await requireAdmin();
  if (startDate > endDate) return { ok: false, error: "invalid_range" };
  await getDb().insert(rateOverrides).values({ propertyId, startDate, endDate, rate, label: label.slice(0, 100) });
  refresh("/admin/rates", "/");
  return { ok: true };
}

export async function deleteRateOverride(id: number) {
  await requireAdmin();
  await getDb().delete(rateOverrides).where(eq(rateOverrides.id, id));
  refresh("/admin/rates", "/");
  return { ok: true };
}
