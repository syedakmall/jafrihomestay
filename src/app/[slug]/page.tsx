import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPropertyBySlug } from "@/src/lib/db/properties";
import { getUnavailableDates } from "@/src/lib/db/bookings";
import { coverImage } from "@/src/lib/property";
import { StayShell } from "@/src/components/site/stay/StayShell";
import { JsonLd } from "@/src/components/JsonLd";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await getPropertyBySlug((await params).slug);
  if (!data) return { title: "Not found" };
  const { property } = data;
  const description = property.descriptionEn || property.descriptionBm;
  const cover = coverImage(data.images);
  return {
    title: property.name,
    description,
    openGraph: {
      title: property.name,
      description,
      images: cover ? [{ url: cover.path, width: 1200, height: 900, alt: property.name }] : undefined,
    },
  };
}

export default async function StayPage({ params }: Props) {
  const data = await getPropertyBySlug((await params).slug);
  if (!data) notFound();
  return (
    <>
      <JsonLd data={data} />
      <StayShell data={data} unavailableDates={await getUnavailableDates(data.property.id)} />
    </>
  );
}
