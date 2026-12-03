"use client";

import { Plus } from "lucide-react";
import { useLocale } from "@/src/i18n/LocaleContext";
import { faqsFor } from "@/src/i18n/dictionary";
import { iconFor } from "@/src/components/icons";
import type { Property } from "@/src/lib/db/schema";

export function Info({ property, rules }: { property: Property; rules: { icon: string; bm: string; en: string }[] }) {
  const { t, locale } = useLocale();

  return (
    <section id="info" className="py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <h2 className="font-display text-4xl tracking-[-0.02em] sm:text-5xl">{t.info.title}</h2>

        <div className="mt-12 grid gap-14 lg:grid-cols-2">
          <div>
            <h3 className="font-display text-2xl">{t.info.rules}</h3>
            <ol className="mt-6 space-y-5">
              {rules.map((r, i) => {
                const Icon = iconFor(r.icon);
                return (
                  <li key={i} className="flex gap-4">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-well">
                      <Icon size={18} strokeWidth={1.8} aria-hidden />
                    </span>
                    <p className="pt-2">{locale === "bm" ? r.bm : r.en}</p>
                  </li>
                );
              })}
            </ol>
          </div>

          <div>
            <h3 className="font-display text-2xl">{t.info.faq}</h3>
            <div className="mt-4 divide-y divide-line border-b border-line">
              {faqsFor(property, locale).map((f) => (
                <details key={f.q} className="group">
                  <summary className="flex items-center justify-between gap-4 py-4 font-semibold">
                    {f.q}
                    <Plus size={18} className="faq-plus shrink-0 text-accent-deep" aria-hidden />
                  </summary>
                  <p className="max-w-prose pb-5 text-ink-soft">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
