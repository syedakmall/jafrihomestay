"use client";

import { MapContainer, Marker, TileLayer } from "react-leaflet";
import L from "leaflet";
import type { Pin } from "./StayMap";

const PIN_DROP_STAGGER_MS = 180;
const LABEL_DELAY_MS = 520;

function escapeHtml(text: string): string {
  return text.replace(/[<>&"]/g, "");
}

function pinIcon(label: string, delay: number) {
  return L.divIcon({
    className: "stay-pin",
    iconSize: [56, 72],
    iconAnchor: [28, 66],
    html: `
      <div class="stay-pin-frame">
        <div class="stay-pin-shadow" style="animation-delay:${delay}ms"></div>
        <svg class="stay-pin-body" style="animation-delay:${delay}ms" width="56" height="68" viewBox="0 0 48 60" aria-hidden="true">
          <path class="stay-pin-drop" d="M24 57 C24 57 4.5 36 4.5 22 A19.5 19.5 0 0 1 43.5 22 C43.5 36 24 57 24 57 Z"/>
          <circle class="stay-pin-face" cx="24" cy="22" r="12.5"/>
          <path class="stay-pin-roof" d="M17.5 23 L24 17 L30.5 23"/>
          <path class="stay-pin-wall" d="M19.5 21.5 V28.5 H28.5 V21.5"/>
          <rect class="stay-pin-door" x="22.4" y="24.5" width="3.2" height="4" rx="1"/>
        </svg>
        <div class="stay-pin-label" style="animation-delay:${delay + LABEL_DELAY_MS}ms">${escapeHtml(label)}</div>
      </div>`,
  });
}

function viewFor(pins: Pin[]) {
  if (pins.length === 1) return { center: [pins[0].lat, pins[0].lng] as [number, number], zoom: 16 };
  return {
    bounds: L.latLngBounds(pins.map((p) => [p.lat, p.lng] as [number, number])),
    boundsOptions: { paddingTopLeft: [60, 80] as [number, number], paddingBottomRight: [200, 40] as [number, number] },
  };
}

export default function LeafletMap({ pins }: { pins: Pin[] }) {
  return (
    <MapContainer {...viewFor(pins)} scrollWheelZoom={false} className="map-muted">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {pins.map((pin, i) => (
        <Marker
          key={pin.label}
          position={[pin.lat, pin.lng]}
          icon={pinIcon(pin.label, i * PIN_DROP_STAGGER_MS)}
          keyboard={false}
          eventHandlers={pin.href ? { click: () => window.location.assign(pin.href!) } : undefined}
        />
      ))}
    </MapContainer>
  );
}
