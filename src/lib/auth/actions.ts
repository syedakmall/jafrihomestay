"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { getDb } from "@/src/lib/db";
import { admins } from "@/src/lib/db/schema";
import { createSession, destroySession } from "./session";

export async function loginAction(
  _prev: { error: string | null },
  formData: FormData
): Promise<{ error: string | null }> {
  const username = String(formData.get("username") ?? "");
  const password = String(formData.get("password") ?? "");

  const db = getDb();
  const row = db.select().from(admins).where(eq(admins.username, username)).all()[0];

  if (!row || !bcrypt.compareSync(password, row.passwordHash)) {
    return { error: "invalid" };
  }

  await createSession(username);
  const from = String(formData.get("from") ?? "/admin");
  redirect(from.startsWith("/admin") && from !== "/admin/login" ? from : "/admin");
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}
