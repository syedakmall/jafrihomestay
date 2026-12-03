"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Upload, Trash2, ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { uploadImage, deleteImage, updateImage, moveImage } from "@/src/lib/admin/actions";
import { PageHeader, btn, inputCls } from "./ui";

type Img = { id: number; roomId: number | null; path: string; caption: string; sort: number };
type Room = { id: number; name: string; sort: number };

export function GalleryClient({ propertyId, rooms, images }: { propertyId: number; rooms: Room[]; images: Img[] }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [busy, start] = useTransition();

  const upload = async (files: FileList | File[]) => {
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (list.length === 0) return setMsg({ kind: "err", text: "Pick image files (JPG, PNG or WebP)." });
    setMsg(null);
    setUploading(list.length);
    let failed = 0;
    for (const file of list) {
      const res = await uploadImage(propertyId, null, file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " "), file);
      if (!res.ok) failed++;
      setUploading((n) => n - 1);
    }
    setMsg(failed ? { kind: "err", text: `${failed} photo(s) didn't upload. Each must be under 8 MB.` } : { kind: "ok", text: "Uploaded. Tag each photo with its room so it shows on the right card." });
    router.refresh();
  };

  const sorted = [...images].sort((a, b) => a.sort - b.sort || a.id - b.id);

  return (
    <div>
      <PageHeader title="Photos" lead="The first untagged photo becomes the big picture at the top of the website. Tagged photos appear on their room." />

      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          upload(e.dataTransfer.files);
        }}
        disabled={uploading > 0}
        className={`flex w-full flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
          drag ? "border-accent-deep bg-tint-soft" : "border-line bg-white hover:border-accent"
        }`}
      >
        {uploading > 0 ? <Loader2 size={26} className="animate-spin" aria-hidden /> : <Upload size={26} aria-hidden />}
        <span className="font-semibold">{uploading > 0 ? `Uploading ${uploading} photo(s)` : "Drop photos here or tap to choose"}</span>
        <span className="text-sm text-ink-soft">JPG, PNG or WebP, up to 8 MB each</span>
      </button>
      <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => e.target.files && upload(e.target.files)} />

      {msg && (
        <p role="status" className={`mt-4 rounded-2xl bg-white px-4 py-3 text-sm ${msg.kind === "err" ? "text-danger" : ""}`}>
          {msg.text}
        </p>
      )}

      {sorted.length === 0 ? (
        <p className="mt-8 text-center text-ink-soft">No photos yet. Until you add some, the website shows a drawing of the house.</p>
      ) : (
        <ul className="mt-8 grid grid-cols-[repeat(auto-fill,minmax(min(100%,15rem),1fr))] gap-5">
          {sorted.map((img, i) => (
            <li key={img.id} className="overflow-hidden rounded-3xl border border-line bg-white">
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.path} alt={img.caption} className="aspect-[4/3] w-full object-cover" />
                {i === sorted.findIndex((x) => x.roomId === null) && (
                  <span className="absolute top-3 left-3 rounded-full bg-white px-2.5 py-1 text-xs font-semibold">Cover photo</span>
                )}
              </div>
              <div className="space-y-2 p-3">
                <input
                  aria-label="Caption"
                  defaultValue={img.caption}
                  onBlur={(e) => e.target.value !== img.caption && start(async () => void (await updateImage(img.id, { caption: e.target.value, roomId: img.roomId })))}
                  placeholder="Caption"
                  className={inputCls}
                />
                <select
                  aria-label="Room"
                  value={img.roomId ?? ""}
                  onChange={(e) =>
                    start(async () => {
                      await updateImage(img.id, { caption: img.caption, roomId: e.target.value ? Number(e.target.value) : null });
                      router.refresh();
                    })
                  }
                  className={inputCls}
                >
                  <option value="">Outside / general</option>
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
                <div className="flex items-center justify-between pt-1">
                  <div className="flex">
                    <button disabled={busy || i === 0} onClick={() => start(async () => { await moveImage(propertyId, img.id, -1); router.refresh(); })} className={btn.ghost} aria-label="Move earlier">
                      <ArrowLeft size={16} />
                    </button>
                    <button disabled={busy || i === sorted.length - 1} onClick={() => start(async () => { await moveImage(propertyId, img.id, 1); router.refresh(); })} className={btn.ghost} aria-label="Move later">
                      <ArrowRight size={16} />
                    </button>
                  </div>
                  <button
                    disabled={busy}
                    onClick={() => {
                      if (!window.confirm("Delete this photo? This can't be undone.")) return;
                      start(async () => {
                        await deleteImage(img.id);
                        router.refresh();
                      });
                    }}
                    className={`${btn.ghost} text-danger`}
                    aria-label="Delete photo"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
