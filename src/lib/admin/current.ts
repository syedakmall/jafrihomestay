import { cookies } from "next/headers";
import { getDefaultProperty, getPropertyById, type PropertyData } from "@/src/lib/db/queries";

export const ADMIN_PROPERTY_COOKIE = "jafri_admin_property";

/** The stay the admin is currently managing (picked in the sidebar switcher). */
export async function getAdminProperty(): Promise<PropertyData> {
  const id = Number((await cookies()).get(ADMIN_PROPERTY_COOKIE)?.value);
  return (id ? getPropertyById(id) : null) ?? getDefaultProperty()!;
}
