import { eq } from "drizzle-orm";
import { getDb } from "@/src/lib/db";
import { uploads } from "@/src/lib/db/schema";
import { verifySession } from "@/src/lib/auth/session";
import { isPrivateUpload } from "@/src/lib/uploads";

const notFound = () => new Response("Not found", { status: 404 });

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const isPrivate = isPrivateUpload(name);
  if (isPrivate && !(await verifySession())) return notFound();

  const [row] = await getDb()
    .select({ mime: uploads.mime, data: uploads.data })
    .from(uploads)
    .where(eq(uploads.name, name))
    .limit(1);
  if (!row) return notFound();

  return new Response(new Uint8Array(row.data), {
    headers: {
      "Content-Type": row.mime,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": isPrivate ? "private, no-store" : "public, max-age=31536000, immutable",
    },
  });
}
