import { redirect } from "next/navigation";

// Old link from when the site had one stay; send people to pick a stay.
export default function BookPage() {
  redirect("/");
}
