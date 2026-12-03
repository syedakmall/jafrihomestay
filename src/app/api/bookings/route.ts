import { NextResponse } from "next/server";
import { getDb } from "@/src/lib/db";
import { bookings } from "@/src/lib/db/schema";
import {
  getPropertyBySlug,
  overlapsBooking,
  isBlocked,
  priceBreakdown,
  generateRef,
  toISO,
} from "@/src/lib/db/queries";
import { waLink } from "@/src/lib/wa";

const MAX_NIGHTS = 30;

function isValidISO(s: unknown): s is string {
  return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s));
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "server" }, { status: 400 });
  }

  const slug = String(body.slug ?? "indera-sempurna");
  const data = getPropertyBySlug(slug);
  if (!data) {
    return NextResponse.json({ ok: false, error: "server" }, { status: 404 });
  }

  const guestName = String(body.guestName ?? "").trim();
  const phone = String(body.phone ?? "").trim();
  const checkIn = body.checkIn;
  const checkOut = body.checkOut;
  const guests = Number(body.guests ?? 0);
  const notes = String(body.notes ?? "").slice(0, 500);

  if (!isValidISO(checkIn) || !isValidISO(checkOut)) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  if (checkIn >= checkOut) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  const nights =
    (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000;
  if (nights > MAX_NIGHTS) {
    return NextResponse.json({ ok: false, error: "tooLong" }, { status: 400 });
  }
  if (!guestName || guestName.length > 100 || !phone || phone.length > 30) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  if (!Number.isInteger(guests) || guests < 1 || guests > 20) {
    return NextResponse.json({ ok: false, error: "guests" }, { status: 400 });
  }
  if (checkIn < toISO(new Date())) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  if (overlapsBooking(data.property.id, checkIn, checkOut)) {
    return NextResponse.json({ ok: false, error: "overlap" }, { status: 409 });
  }
  const blocked = isBlocked(data.property.id, checkIn, checkOut);
  if (blocked.length > 0) {
    return NextResponse.json({ ok: false, error: "blocked" }, { status: 409 });
  }

  const breakdown = priceBreakdown(
    data.property,
    data.rateOverrides,
    checkIn,
    checkOut
  );
  const ref = generateRef();

  getDb()
    .insert(bookings)
    .values({
      ref,
      propertyId: data.property.id,
      guestName,
      phone,
      checkIn,
      checkOut,
      guests,
      total: breakdown.total,
      deposit: data.property.deposit,
      status: "pending",
      notes,
    })
    .run();

  const host = data.contacts[0];
  if (!host?.phone) return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
  const contact = host.phone;
  const lines = [
    `Salam ${host.name}! Saya nak tempah ${data.property.name}.`,
    "",
    `Rujukan: ${ref}`,
    `Tarikh: ${checkIn} hingga ${checkOut} (${breakdown.nights} malam)`,
    `Tetamu: ${guests} orang`,
    `Jumlah: RM${breakdown.total} + deposit RM${data.property.deposit}`,
    "",
    `Nama: ${guestName}`,
    `Tel: ${phone}`,
    ...(notes ? [`Nota: ${notes}`] : []),
  ];
  const waUrl = waLink(contact, lines.join("\n"));

  return NextResponse.json({ ok: true, ref, waUrl, total: breakdown.total });
}
