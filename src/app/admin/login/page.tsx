import type { Metadata } from "next";
import { LoginForm } from "@/src/components/admin/shell/LoginForm";

export const metadata: Metadata = {
  title: "Admin login",
  robots: { index: false, follow: false },
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const { from } = await searchParams;
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4 py-12">
      <LoginForm from={from ?? "/admin"} />
    </div>
  );
}
