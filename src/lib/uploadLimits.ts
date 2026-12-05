export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

export function uploadError(file: File): "not_image" | "too_large" | null {
  if (!file.type.startsWith("image/")) return "not_image";
  if (file.size > MAX_UPLOAD_BYTES) return "too_large";
  return null;
}
