import { eq } from "drizzle-orm";
import { getDb } from "@/src/lib/db";
import { uploads } from "@/src/lib/db/schema";

export { uploadError } from "./uploadLimits";

const UPLOAD_PREFIX = "/uploads/";
const IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp", "avif", "gif"];

function extensionOf(file: File): string {
  const ext = (file.name.split(".").pop() ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
  return IMAGE_EXTENSIONS.includes(ext) ? ext : "jpg";
}

export async function saveUpload(file: File, prefix: string): Promise<string> {
  const name = `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extensionOf(file)}`;
  await getDb().insert(uploads).values({ name, mime: file.type, data: new Uint8Array(await file.arrayBuffer()) });
  return `${UPLOAD_PREFIX}${name}`;
}

export async function deleteUpload(path: string) {
  if (!path.startsWith(UPLOAD_PREFIX)) return;
  await getDb().delete(uploads).where(eq(uploads.name, path.slice(UPLOAD_PREFIX.length)));
}

export function isPrivateUpload(name: string): boolean {
  return name.startsWith("receipt-");
}
