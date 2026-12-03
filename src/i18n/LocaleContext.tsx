"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { dict, type Locale, type Dict } from "./dictionary";

type LocaleCtx = {
  locale: Locale;
  t: Dict;
  setLocale: (l: Locale) => void;
};

const Ctx = createContext<LocaleCtx | null>(null);

/** `host` fills {host} in the copy with whoever answers this stay's WhatsApp. */
export function LocaleProvider({ children, host = "kami" }: { children: React.ReactNode; host?: string }) {
  const [locale, setLocaleState] = useState<Locale>("bm");

  useEffect(() => {
    const saved = window.localStorage.getItem("jafri-locale");
    if (saved === "en") {
      // Read after hydration so server and first client render agree.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLocaleState("en");
      document.documentElement.lang = "en";
    }
  }, []);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    window.localStorage.setItem("jafri-locale", l);
    document.documentElement.lang = l === "bm" ? "ms" : "en";
  }, []);

  const t = useMemo(
    () => JSON.parse(JSON.stringify(dict[locale]).replaceAll("{host}", host.replace(/["\\]/g, ""))) as Dict,
    [locale, host]
  );

  return <Ctx.Provider value={{ locale, t, setLocale }}>{children}</Ctx.Provider>;
}

export function useLocale(): LocaleCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useLocale must be used inside LocaleProvider");
  return ctx;
}
