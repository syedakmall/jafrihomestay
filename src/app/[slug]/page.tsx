import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPropertyBySlug, getUnavailableDates } from "@/src/lib/db/queries";
import { SiteShell } from "@/src/components/site/SiteShell";
import { JsonLd } from "@/src/components/JsonLd";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const data = getPropertyBySlug(slug);
  if (!data) return { title: "Not found" };
  return {
    title: data.property.name,
    description: data.property.descriptionBm,
    openGraph: {
      title: data.property.name,
      description: data.property.descriptionBm,
    },
  };
}

export default async function PropertyPage({ params }: Params) {
  const { slug } = await params;
  const data = getPropertyBySlug(slug);
  if (!data) notFound();
  return (
    <>
      <JsonLd data={data} />
      <SiteShell data={data} unavailableDates={getUnavailableDates(data.property.id)} homeHref={`/${slug}`} />
    </>
  );
}
