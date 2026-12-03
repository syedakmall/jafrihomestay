import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { getAllProperties } from "@/src/lib/db/queries";
import { HomeShell } from "@/src/components/site/HomeShell";

export default async function Home() {
  await connection();
  const stays = getAllProperties();
  if (stays.length === 0) notFound();
  if (stays.length === 1) redirect(`/${stays[0].property.slug}`);
  return <HomeShell stays={stays} />;
}
