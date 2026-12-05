import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

export const primaryButton =
  "inline-flex items-center justify-center rounded-full bg-accent font-semibold text-ink transition-transform duration-200 ease-out hover:-translate-y-0.5 active:translate-y-0";

export const outlineButton =
  "inline-flex items-center justify-center rounded-full border border-ink font-semibold transition-colors hover:bg-white";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-6xl px-5 sm:px-8 ${className}`}>{children}</div>;
}

export function SectionTitle({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <h2 className={`font-display text-4xl tracking-[-0.02em] sm:text-5xl ${className}`}>{children}</h2>;
}

export function BackLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link href={href} className={`-ml-1 inline-flex min-h-11 items-center gap-2 px-1 text-sm text-ink-soft transition-colors hover:text-ink ${className}`}>
      <ArrowLeft size={16} aria-hidden /> {children}
    </Link>
  );
}
