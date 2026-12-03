"use client";

import Link from "next/link";
import { useLocale } from "@/src/i18n/LocaleContext";
import { waLink } from "@/src/lib/wa";

function prettyPhone(p: string) {
  const d = p.replace(/[^0-9]/g, "");
  return d.length >= 10 ? `${d.slice(0, 3)}-${d.slice(3, 6)} ${d.slice(6)}` : p;
}

export function Footer({
  title,
  area,
  address,
  contacts,
}: {
  title: string;
  area: string;
  address?: string;
  contacts: { name: string; phone: string }[];
}) {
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
          <ul className="mt-3 space-y-2">
            {contacts.map((c) => (
              <li key={c.phone}>
                <a
                  href={waLink(c.phone)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-tint/60 underline-offset-4 hover:decoration-tint"
                >
                  {c.name} <span className="num">{prettyPhone(c.phone)}</span>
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
      <div className="mx-auto mt-12 flex max-w-6xl justify-between gap-4 border-t border-well/15 px-5 pt-6 text-sm text-well/70 sm:px-8">
        <span>&copy; {new Date().getFullYear()} {title}</span>
        <Link href="/admin" className="hover:text-white">{t.footer.admin}</Link>
      </div>
    </footer>
  );
}
