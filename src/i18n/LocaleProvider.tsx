"use client";

import { createContext, useContext, useEffect, useSyncExternalStore } from "react";
import { messages, type Locale, type Messages } from "./messages";

const STORAGE_KEY = "jafri-locale";
const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

function storedLocale(): Locale {
  return window.localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "bm";
}

function setLocale(locale: Locale) {
  window.localStorage.setItem(STORAGE_KEY, locale);
  listeners.forEach((notify) => notify());
}

type LocaleContextValue = { locale: Locale; t: Messages; setLocale: (locale: Locale) => void };

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const locale = useSyncExternalStore(subscribe, storedLocale, () => "bm" as const);

  useEffect(() => {
    document.documentElement.lang = locale === "bm" ? "ms" : "en";
  }, [locale]);

  return <LocaleContext.Provider value={{ locale, t: messages[locale], setLocale }}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const value = useContext(LocaleContext);
  if (!value) throw new Error("useLocale must be used inside LocaleProvider");
  return value;
}
