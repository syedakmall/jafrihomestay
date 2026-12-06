"use client";

import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { useLocale } from "@/src/i18n/LocaleProvider";
import type { Contact } from "@/src/lib/db/properties";
import { prettyPhone, waLink } from "@/src/lib/wa";

export function Footer({ title, area, address, contacts }: { title: string; area: string; address?: string; contacts: Contact[] }) {
  const { t } = useLocale();

  return (
    <footer className="bg-ink pt-16 pb-28 text-well md:pb-14">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-3xl text-white">{title}</p>
          <p className="mt-2 max-w-xs text-well/80">{area}</p>
        </div>
        <div>
          <h2 className="text-sm text-well/70">{t.footer.contact}</h2>
          <ul className="mt-2">
            {contacts.map((contact) => (
              <li key={contact.phone}>
                <a
                  href={waLink(contact.phone)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1 underline decoration-tint/60 underline-offset-4 hover:decoration-tint"
                >
                  {contact.name} <span className="num">{prettyPhone(contact.phone)}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        {address && (
          <div>
            <h2 className="text-sm text-well/70">{t.footer.address}</h2>
            <p className="mt-3">{address}</p>
          </div>
        )}
      </div>
      <div className="mx-auto mt-12 flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-well/15 px-5 pt-4 text-sm text-well/70 sm:px-8">
        <span>{new Date().getFullYear()} {title}</span>
        <Link href="/admin" rel="nofollow" className="inline-flex min-h-11 items-center gap-1.5 transition-colors hover:text-white">
          <LockKeyhole size={14} aria-hidden /> {t.footer.admin}
        </Link>
      </div>
    </footer>
  );
}
