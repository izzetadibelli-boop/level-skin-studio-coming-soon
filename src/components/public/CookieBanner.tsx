"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePhrase } from "@/components/public/CopyProvider";
import type { Locale } from "@/lib/i18n";

export function CookieBanner({ locale }: { locale: Locale }) {
  const { copy, t } = usePhrase(locale);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const stored = window.localStorage.getItem("lss-cookies");
    setVisible(stored !== "accepted" && stored !== "refused");
  }, []);
  useEffect(() => {
    if (!visible) {
      document.documentElement.style.setProperty("--banner", "0px");
      return;
    }
    const node = document.getElementById("cookie-banner");
    if (!node) return;
    const apply = () => document.documentElement.style.setProperty("--banner", `${node.offsetHeight}px`);
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(node);
    return () => {
      observer.disconnect();
      document.documentElement.style.setProperty("--banner", "0px");
    };
  }, [visible]);
  if (!visible) return null;
  function choose(value: "accepted" | "refused") {
    window.localStorage.setItem("lss-cookies", value);
    setVisible(false);
  }
  return (
    <div id="cookie-banner" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-cream/95 p-4 backdrop-blur md:p-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <p className="max-w-2xl text-sm leading-relaxed text-ink">
          {t(copy.cookie.text)}{" "}
          <Link href={`/${locale}/cookies`} className="underline">
            {t(copy.cookie.more)}
          </Link>
        </p>
        <div className="grid grid-cols-2 gap-3 sm:flex">
          <button type="button" className="btn-ghost btn" onClick={() => choose("refused")}>
            {t(copy.cookie.refuse)}
          </button>
          <button type="button" className="btn" onClick={() => choose("accepted")}>
            {t(copy.cookie.accept)}
          </button>
        </div>
      </div>
    </div>
  );
}
