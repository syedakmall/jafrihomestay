import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPropertyBySlug, getUnavailableDates } from "@/src/lib/db/queries";
import { BookingShell } from "@/src/components/site/BookingShell";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ in?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = getPropertyBySlug(slug);
  return { title: data ? `Tempah ${data.property.name}` : "Not found" };
}

export default async function PropertyBookPage({ params, searchParams }: Props) {
  const [{ slug }, { in: checkIn }] = await Promise.all([params, searchParams]);
  const data = getPropertyBySlug(slug);
  if (!data) notFound();
  return (
    <BookingShell
      data={data}
      unavailableDates={getUnavailableDates(data.property.id)}
      homeHref={`/${slug}`}
      checkIn={checkIn}
    />
  );
}
