"use client";

import { useRef, useState } from "react";
import { Loader2, Upload } from "lucide-react";

export function UploadZone({ uploading, onFiles }: { uploading: number; onFiles: (files: FileList) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          onFiles(e.dataTransfer.files);
        }}
        disabled={uploading > 0}
        className={`flex w-full flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
          dragging ? "border-accent-deep bg-tint-soft" : "border-line bg-white hover:border-accent"
        }`}
      >
        {uploading > 0 ? <Loader2 size={26} className="animate-spin" aria-hidden /> : <Upload size={26} aria-hidden />}
        <span className="font-semibold">{uploading > 0 ? `Uploading ${uploading} photo(s)` : "Drop photos here or tap to choose"}</span>
        <span className="text-sm text-ink-soft">JPG, PNG or WebP, up to 8 MB each</span>
      </button>
      <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={(e) => e.target.files && onFiles(e.target.files)} />
    </>
  );
}
