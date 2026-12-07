"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { IntlProvider } from "react-intl";
import enMessages from "../../messages/en.json";
import idMessages from "../../messages/id.json";

export const locales = ["en", "id"] as const;
export type Locale = (typeof locales)[number];

type NestedMessages = Record<string, unknown>;

const rawByLocale: Record<Locale, NestedMessages> = {
  en: enMessages as NestedMessages,
  id: idMessages as NestedMessages,
};

function flattenMessages(nested: NestedMessages, prefix = ""): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(nested)) {
    const nextKey = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") {
      out[nextKey] = value;
    } else if (value && typeof value === "object" && !Array.isArray(value)) {
      Object.assign(out, flattenMessages(value as NestedMessages, nextKey));
    }
  }
  return out;
}

const flatByLocale: Record<Locale, Record<string, string>> = {
  en: flattenMessages(rawByLocale.en),
  id: flattenMessages(rawByLocale.id),
};

interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  rawMessages: NestedMessages;
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: "en",
  setLocale: () => {},
  rawMessages: rawByLocale.en,
});

export function useLocale() {
  return useContext(LocaleContext);
}

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramLocale = params.get("lang") as Locale | null;
    const stored = window.localStorage.getItem("mw-locale") as Locale | null;
    const next =
      paramLocale && locales.includes(paramLocale)
        ? paramLocale
        : stored && locales.includes(stored)
          ? stored
          : "en";
    setLocaleState(next);
    document.documentElement.lang = next;
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    window.localStorage.setItem("mw-locale", next);
    document.documentElement.lang = next;
  }, []);

  const contextValue = useMemo(
    () => ({ locale, setLocale, rawMessages: rawByLocale[locale] }),
    [locale, setLocale]
  );

  return (
    <LocaleContext.Provider value={contextValue}>
      <IntlProvider locale={locale} defaultLocale="en" messages={flatByLocale[locale]}>
        {children}
      </IntlProvider>
    </LocaleContext.Provider>
  );
}
