"use client";

import { ArrowLeft, ArrowRight, Trash2 } from "lucide-react";
import { btn, inputCls } from "../ui/primitives";

export type AdminPhoto = { id: number; roomId: number | null; path: string; caption: string; sort: number };
export type RoomOption = { id: number; name: string };

type PhotoCardProps = {
  photo: AdminPhoto;
  rooms: RoomOption[];
  isCover: boolean;
  isFirst: boolean;
  isLast: boolean;
  busy: boolean;
  onCaption: (caption: string) => void;
  onRoom: (roomId: number | null) => void;
  onMove: (direction: -1 | 1) => void;
  onDelete: () => void;
};

export function PhotoCard({ photo, rooms, isCover, isFirst, isLast, busy, onCaption, onRoom, onMove, onDelete }: PhotoCardProps) {
  return (
    <li className="overflow-hidden rounded-3xl border border-line bg-white">
      <div className="relative">
        <img src={photo.path} alt={photo.caption} className="aspect-[4/3] w-full object-cover" />
        {isCover && <span className="absolute top-3 left-3 rounded-full bg-white px-2.5 py-1 text-xs font-semibold">Cover photo</span>}
      </div>
      <div className="space-y-2 p-3">
        <input
          aria-label="Caption"
          defaultValue={photo.caption}
          onBlur={(e) => e.target.value !== photo.caption && onCaption(e.target.value)}
          placeholder="Caption"
          className={inputCls}
        />
        <select aria-label="Room" value={photo.roomId ?? ""} onChange={(e) => onRoom(e.target.value ? Number(e.target.value) : null)} className={inputCls}>
          <option value="">Outside / general</option>
          {rooms.map((room) => (
            <option key={room.id} value={room.id}>{room.name}</option>
          ))}
        </select>
        <div className="flex items-center justify-between pt-1">
          <div className="flex">
            <button disabled={busy || isFirst} onClick={() => onMove(-1)} className={btn.ghost} aria-label="Move earlier">
              <ArrowLeft size={16} />
            </button>
            <button disabled={busy || isLast} onClick={() => onMove(1)} className={btn.ghost} aria-label="Move later">
              <ArrowRight size={16} />
            </button>
          </div>
          <button disabled={busy} onClick={onDelete} className={`${btn.ghost} text-danger`} aria-label="Delete photo">
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </li>
  );
}
