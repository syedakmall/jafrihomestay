"use client";

import { btn } from "../ui/primitives";

type SaveBarProps = { dirty: boolean; message: string | null; busy: boolean; onSave: () => void; onUndo: () => void; onDismiss: () => void };

export function SaveBar({ dirty, message, busy, onSave, onUndo, onDismiss }: SaveBarProps) {
  const visible = dirty || message;
  return (
    <div
      className={`fixed inset-x-4 bottom-4 z-30 mx-auto flex max-w-xl items-center justify-between gap-4 rounded-full border border-ink bg-white py-2 pr-2 pl-5 transition-[transform,opacity] duration-[220ms] ease-out md:left-64 ${
        visible ? "" : "pointer-events-none translate-y-[150%] opacity-0"
      }`}
      role="status"
    >
      <span className="text-sm">{dirty ? "You have unsaved changes." : message}</span>
      <div className="flex gap-2">
        {dirty ? (
          <>
            <button onClick={onUndo} className={btn.ghost}>Undo</button>
            <button onClick={onSave} disabled={busy} className={btn.primary}>Save</button>
          </>
        ) : (
          <button onClick={onDismiss} className={btn.ghost}>OK</button>
        )}
      </div>
    </div>
  );
}
