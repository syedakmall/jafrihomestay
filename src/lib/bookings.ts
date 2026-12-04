export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed";

export const BOOKING_STATUSES: BookingStatus[] = ["pending", "confirmed", "cancelled", "completed"];

export const ACTIVE_STATUSES: BookingStatus[] = ["pending", "confirmed"];

export const MAX_NIGHTS = 30;

export const MAX_GUESTS = 20;

export function isActive(booking: { status: string }): boolean {
  return booking.status === "pending" || booking.status === "confirmed";
}

export function covers(booking: { checkIn: string; checkOut: string }, date: string): boolean {
  return booking.checkIn <= date && booking.checkOut > date;
}

export function isStalePending(booking: { status: string; createdAt: string }): boolean {
  if (booking.status !== "pending") return false;
  const created = Date.parse(booking.createdAt);
  return Number.isFinite(created) && Date.now() - created > 86_400_000;
}
