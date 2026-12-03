"use client";

import { MapContainer, TileLayer, Marker } from "react-leaflet";
import L from "leaflet";

export type Pin = { lat: number; lng: number; label: string; href?: string };

function pinIcon(label: string, delay: number) {
  const safe = label.replace(/[<>&"]/g, "");
  const d = `animation-delay:${delay}ms`;
  return L.divIcon({
    className: "jafri-pin",
    iconSize: [56, 72],
    iconAnchor: [28, 66],
    html: `
      <div style="position:relative;width:56px;height:72px">
        <div class="pin-shadow" style="${d};position:absolute;left:16px;bottom:2px;width:24px;height:8px;border-radius:50%;background:rgba(31,38,23,.3);filter:blur(2px)"></div>
        <svg class="pin-body" width="56" height="68" viewBox="0 0 48 60" style="${d};position:absolute;left:0;top:0;overflow:visible" aria-hidden="true">
          <path d="M24 57 C24 57 4.5 36 4.5 22 A19.5 19.5 0 0 1 43.5 22 C43.5 36 24 57 24 57 Z"
            fill="#FF5A22" stroke="#1F2617" stroke-width="2.5" stroke-linejoin="round"/>
          <circle cx="24" cy="22" r="12.5" fill="#FBFCFB" stroke="#1F2617" stroke-width="2"/>
          <path d="M17.5 23 L24 17 L30.5 23" fill="none" stroke="#1F2617" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M19.5 21.5 V28.5 H28.5 V21.5" fill="#7D8D39" stroke="#1F2617" stroke-width="2" stroke-linejoin="round"/>
          <rect x="22.4" y="24.5" width="3.2" height="4" rx="1" fill="#1F2617"/>
        </svg>
        <div class="pin-label" style="animation-delay:${delay + 520}ms;position:absolute;left:54px;top:8px;white-space:nowrap;background:#FBFCFB;color:#1F2617;border:1.5px solid #1F2617;border-radius:999px;padding:5px 12px;font:600 14px/1.2 var(--font-body),system-ui,sans-serif">${safe}</div>
      </div>`,
  });
}

export default function MapInner({ pins }: { pins: Pin[] }) {
  const single = pins.length === 1;
  const view = single
    ? { center: [pins[0].lat, pins[0].lng] as [number, number], zoom: 16 }
    : {
        bounds: L.latLngBounds(pins.map((p) => [p.lat, p.lng] as [number, number])),
        boundsOptions: { paddingTopLeft: [60, 80] as [number, number], paddingBottomRight: [200, 40] as [number, number] },
      };

  return (
    <MapContainer {...view} scrollWheelZoom={false} className="map-warm">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {pins.map((p, i) => (
        <Marker
          key={p.label}
          position={[p.lat, p.lng]}
          icon={pinIcon(p.label, i * 180)}
          keyboard={false}
          eventHandlers={p.href ? { click: () => window.location.assign(p.href!) } : undefined}
        />
      ))}
    </MapContainer>
  );
}
