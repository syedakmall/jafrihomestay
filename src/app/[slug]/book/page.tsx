import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPropertyBySlug } from "@/src/lib/db/properties";
import { getUnavailableDates } from "@/src/lib/db/bookings";
import { BookingShell } from "@/src/components/site/booking/BookingShell";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ in?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await getPropertyBySlug((await params).slug);
  return { title: data ? `Tempah ${data.property.name}` : "Not found" };
}

export default async function BookPage({ params, searchParams }: Props) {
  const [{ slug }, { in: checkIn }] = await Promise.all([params, searchParams]);
  const data = await getPropertyBySlug(slug);
  if (!data) notFound();
  return <BookingShell data={data} unavailableDates={await getUnavailableDates(data.property.id)} checkIn={checkIn} />;
}
