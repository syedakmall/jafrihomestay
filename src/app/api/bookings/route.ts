import { NextResponse } from "next/server";
import { getDb } from "@/src/lib/db";
import { bookings } from "@/src/lib/db/schema";
import { getPropertyBySlug } from "@/src/lib/db/properties";
import { hasBlockedNight, nextBookingRef, overlapsBooking } from "@/src/lib/db/bookings";
import { MAX_GUESTS, MAX_NIGHTS } from "@/src/lib/bookings";
import { isISODate, nightsBetween, todayISO } from "@/src/lib/dates";
import { quote, rulesFor } from "@/src/lib/pricing";
import { waLink } from "@/src/lib/wa";

type BookingError = "server" | "invalid" | "tooLong" | "guests" | "overlap" | "blocked";

function fail(error: BookingError, status: number) {
  return NextResponse.json({ ok: false, error }, { status });
}

function bookingMessage(lines: {
  host: string;
  stay: string;
  ref: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  total: number;
  deposit: number;
  guestName: string;
  phone: string;
  notes: string;
}) {
  return [
    `Salam ${lines.host}! Saya nak tempah ${lines.stay}.`,
    "",
    `Rujukan: ${lines.ref}`,
    `Tarikh: ${lines.checkIn} hingga ${lines.checkOut} (${lines.nights} malam)`,
    `Tetamu: ${lines.guests} orang`,
    `Jumlah: RM${lines.total} + deposit RM${lines.deposit}`,
    "",
    `Nama: ${lines.guestName}`,
    `Tel: ${lines.phone}`,
    ...(lines.notes ? [`Nota: ${lines.notes}`] : []),
  ].join("\n");
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return fail("server", 400);

  const data = await getPropertyBySlug(String(body.slug ?? ""));
  if (!data) return fail("server", 404);

  const guestName = String(body.guestName ?? "").trim();
  const phone = String(body.phone ?? "").trim();
  const guests = Number(body.guests ?? 0);
  const notes = String(body.notes ?? "").slice(0, 500);
  const { checkIn, checkOut } = body;

  if (!isISODate(checkIn) || !isISODate(checkOut) || checkIn >= checkOut || checkIn < todayISO()) {
    return fail("invalid", 400);
  }
  if (nightsBetween(checkIn, checkOut) > MAX_NIGHTS) return fail("tooLong", 400);
  if (!guestName || guestName.length > 100 || !phone || phone.length > 30) return fail("invalid", 400);
  if (!Number.isInteger(guests) || guests < 1 || guests > MAX_GUESTS) return fail("guests", 400);

  const { property } = data;
  const host = data.contacts[0];
  if (!host?.phone) return fail("server", 500);
  if (await overlapsBooking(property.id, checkIn, checkOut)) return fail("overlap", 409);
  if (await hasBlockedNight(property.id, checkIn, checkOut)) return fail("blocked", 409);

  const price = quote(rulesFor(property, data.rateOverrides), checkIn, checkOut);
  const ref = await nextBookingRef();

  await getDb().insert(bookings).values({
    ref,
    propertyId: property.id,
    guestName,
    phone,
    checkIn,
    checkOut,
    guests,
    total: price.total,
    deposit: property.deposit,
    status: "pending",
    notes,
  });

  const message = bookingMessage({
    host: host.name,
    stay: property.name,
    ref,
    checkIn,
    checkOut,
    nights: price.nights.length,
    guests,
    total: price.total,
    deposit: property.deposit,
    guestName,
    phone,
    notes,
  });

  return NextResponse.json({ ok: true, ref, waUrl: waLink(host.phone, message), total: price.total });
}
