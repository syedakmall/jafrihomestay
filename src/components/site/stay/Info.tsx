"use client";

import { Plus } from "lucide-react";
import { useLocale } from "@/src/i18n/LocaleProvider";
import { faqsFor } from "@/src/i18n/faq";
import { iconFor } from "@/src/components/icons";
import type { Rule } from "@/src/lib/db/properties";
import type { Property } from "@/src/lib/db/schema";
import { Container, SectionTitle } from "../shared/ui";

export function Info({ property, rules }: { property: Property; rules: Rule[] }) {
  const { t, locale } = useLocale();

  return (
    <section id="info" className="py-20 md:py-28">
      <Container>
        <SectionTitle>{t.info.title}</SectionTitle>

        <div className="mt-12 grid gap-14 lg:grid-cols-2">
          <div>
            <h3 className="font-display text-2xl">{t.info.rules}</h3>
            <ol className="mt-6 space-y-5">
              {rules.map((rule, i) => {
                const Icon = iconFor(rule.icon);
                return (
                  <li key={i} className="flex gap-4">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-well">
                      <Icon size={18} strokeWidth={1.8} aria-hidden />
                    </span>
                    <p className="pt-2">{locale === "bm" ? rule.bm : rule.en}</p>
                  </li>
                );
              })}
            </ol>
          </div>

          <div>
            <h3 className="font-display text-2xl">{t.info.faq}</h3>
            <div className="mt-4 divide-y divide-line border-b border-line">
              {faqsFor(property, locale).map((faq) => (
                <details key={faq.q} className="group">
                  <summary className="flex items-center justify-between gap-4 py-4 font-semibold">
                    {faq.q}
                    <Plus size={18} className="faq-plus shrink-0 text-accent-deep" aria-hidden />
                  </summary>
                  <p className="max-w-prose pb-5 text-ink-soft">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
