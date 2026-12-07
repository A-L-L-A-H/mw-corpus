"use client";

import { useIntl } from "react-intl";
import { useLocale } from "@/components/locale-provider";

type Values = Record<string, string | number>;

function getPath(obj: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((value, key) => {
    if (value && typeof value === "object") {
      return (value as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

export function useTranslations(namespace?: string) {
  const intl = useIntl();
  const { rawMessages } = useLocale();

  const t = (key: string, values?: Values): string => {
    const fullKey = namespace ? `${namespace}.${key}` : key;
    return intl.formatMessage({ id: fullKey, defaultMessage: key }, values);
  };

  t.raw = <T = unknown>(key: string): T => {
    const fullKey = namespace ? `${namespace}.${key}` : key;
    return getPath(rawMessages, fullKey) as T;
  };

  return t;
}
