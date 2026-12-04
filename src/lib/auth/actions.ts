"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { getDb } from "@/src/lib/db";
import { admins } from "@/src/lib/db/schema";
import { createSession, destroySession } from "./session";

type LoginState = { error: string | null };

function safeRedirectTarget(from: FormDataEntryValue | null): string {
  const target = String(from ?? "/admin");
  return target.startsWith("/admin") && target !== "/admin/login" ? target : "/admin";
}

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const username = String(formData.get("username") ?? "");
  const password = String(formData.get("password") ?? "");

  const [admin] = await getDb().select().from(admins).where(eq(admins.username, username)).limit(1);
  if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) return { error: "invalid" };

  await createSession(username);
  redirect(safeRedirectTarget(formData.get("from")));
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}
