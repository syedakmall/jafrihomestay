"use client";

import dynamic from "next/dynamic";

export type Pin = { lat: number; lng: number; label: string; href?: string };

export const StayMap = dynamic(() => import("./LeafletMap"), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-well" />,
});
