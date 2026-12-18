"use client";

import { createContext, useContext } from "react";
import type { SiteBundle } from "@/lib/defaults";
import type { L10n, Locale } from "@/lib/i18n";

const CopyContext = createContext<SiteBundle["copy"] | null>(null);

export function CopyProvider({ copy, children }: { copy: SiteBundle["copy"]; children: React.ReactNode }) {
  return <CopyContext.Provider value={copy}>{children}</CopyContext.Provider>;
}

export function useCopy() {
  const copy = useContext(CopyContext);
  if (!copy) throw new Error("Textes du site indisponibles");
  return copy;
}

export function usePhrase(locale: Locale) {
  const copy = useCopy();
  return {
    copy,
    t(item: L10n) {
      return item[locale];
    },
  };
}
