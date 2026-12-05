import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { getAllProperties } from "@/src/lib/db/properties";
import { coverImage, stayHref } from "@/src/lib/property";
import { HomeShell } from "@/src/components/site/home/HomeShell";

const TITLE = "Homestay Kuantan & Gambang, Pahang";

export async function generateMetadata(): Promise<Metadata> {
  const stays = await getAllProperties();
  const cover = stays.map((s) => coverImage(s.images)).find(Boolean);
  return {
    title: TITLE,
    description:
      "Rumah Semi-D di Indera Sempurna, Kuantan dan kondo di Arabian Bay Resort, Gambang. Semak tarikh dan tempah terus melalui WhatsApp.",
    openGraph: {
      title: TITLE,
      description: "Dua tempat menginap di Pahang. Tempah terus melalui WhatsApp.",
      images: cover ? [{ url: cover.path, width: 1200, height: 900, alt: "Pahang Homestay" }] : undefined,
    },
  };
}

export default async function Home() {
  await connection();
  const stays = await getAllProperties();
  if (stays.length === 0) notFound();
  if (stays.length === 1) redirect(stayHref(stays[0].property));
  return <HomeShell stays={stays} />;
}
