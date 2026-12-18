"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePhrase } from "@/components/public/CopyProvider";
import type { Locale } from "@/lib/i18n";

const STORAGE_KEY = "lss_cookie_consent";
const LEGACY_KEY = "lss-cookies";

type Consent = "accepted" | "declined";

function normalize(value: string | null | undefined): Consent | null {
  if (value === "accepted") return "accepted";
  if (value === "declined" || value === "refused") return "declined";
  return null;
}

/** Reads the saved choice from localStorage or the cookie (whichever is available). */
function readConsent(): Consent | null {
  try {
    const stored = normalize(window.localStorage.getItem(STORAGE_KEY)) ?? normalize(window.localStorage.getItem(LEGACY_KEY));
    if (stored) return stored;
  } catch {
    /* storage blocked */
  }
  try {
    const match = document.cookie.match(/(?:^|;\s*)lss_cookie_consent=([^;]*)/);
    return normalize(match ? decodeURIComponent(match[1]) : null);
  } catch {
    return null;
  }
}

function saveConsent(value: Consent) {
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
    window.localStorage.setItem(LEGACY_KEY, value === "declined" ? "refused" : value);
  } catch {
    /* storage blocked */
  }
  try {
    document.cookie = `${STORAGE_KEY}=${value}; path=/; max-age=31536000; SameSite=Lax`;
  } catch {
    /* cookies blocked */
  }
}

export function CookieBanner({ locale }: { locale: Locale }) {
  const { copy, t } = usePhrase(locale);
  // Start hidden; decide on mount so a saved choice never flashes the banner.
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    // Static hosting serves pre-rendered HTML that may already contain a banner copy
    // React does not control; drop any banner that is not this component's own node.
    document.querySelectorAll("#cookie-banner").forEach((node) => {
      if (!Object.keys(node).some((key) => key.startsWith("__reactFiber"))) node.remove();
    });
    setVisible(readConsent() === null);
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
  function choose(value: Consent) {
    // Hide immediately and persist client-side; no server call involved.
    setVisible(false);
    saveConsent(value);
    // Do not touch the DOM here: React removes its own banner node when visible=false.
    // (Removing it manually makes React crash with a removeChild NotFoundError.)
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
          <button type="button" className="btn-ghost btn" onClick={() => choose("declined")}>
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
