import { revalidatePath } from "next/cache";
import { verifySession } from "@/src/lib/auth/session";

export async function requireAdmin() {
  const session = await verifySession();
  if (!session) throw new Error("Unauthorized");
  return session;
}

export function refresh(...paths: string[]) {
  for (const path of paths) revalidatePath(path);
}

export function refreshEverything() {
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}
