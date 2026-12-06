import type { Booking } from "@/src/lib/db/schema";
import { isActive } from "@/src/lib/bookings";

export const TABS = [
  { key: "upcoming", label: "Upcoming" },
  { key: "pending", label: "Waiting" },
  { key: "past", label: "Past" },
  { key: "cancelled", label: "Cancelled" },
  { key: "all", label: "All" },
] as const;

export type Tab = (typeof TABS)[number]["key"];

export function inTab(booking: Booking, tab: Tab, today: string): boolean {
  switch (tab) {
    case "all":
      return true;
    case "pending":
      return booking.status === "pending";
    case "cancelled":
      return booking.status === "cancelled";
    case "past":
      return booking.status === "completed" || (booking.status === "confirmed" && booking.checkOut < today);
    case "upcoming":
      return isActive(booking) && booking.checkOut >= today;
  }
}

export function filterBookings(bookings: Booking[], tab: Tab, query: string, today: string): Booking[] {
  const term = query.trim().toLowerCase();
  const soonestFirst = tab === "upcoming" || tab === "pending";
  return bookings
    .filter((b) => inTab(b, tab, today))
    .filter((b) => !term || `${b.guestName} ${b.phone} ${b.ref}`.toLowerCase().includes(term))
    .sort((a, b) => (soonestFirst ? a.checkIn.localeCompare(b.checkIn) : b.checkIn.localeCompare(a.checkIn)));
}

export function emptyMessage(tab: Tab, query: string): string {
  if (query) return "No bookings match that search.";
  return tab === "pending" ? "Nothing waiting for a reply." : "No bookings here yet.";
}
