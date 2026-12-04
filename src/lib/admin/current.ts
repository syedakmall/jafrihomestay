import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifySession } from "@/src/lib/auth/session";
import { getDefaultProperty, getPropertyById, type PropertyData } from "@/src/lib/db/properties";

export const ADMIN_PROPERTY_COOKIE = "jafri_admin_property";

export async function getAdminProperty(): Promise<PropertyData> {
  if (!(await verifySession())) redirect("/admin/login");
  const id = Number((await cookies()).get(ADMIN_PROPERTY_COOKIE)?.value);
  const chosen = id ? await getPropertyById(id) : null;
  return chosen ?? (await getDefaultProperty())!;
}
