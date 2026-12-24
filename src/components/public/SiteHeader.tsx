"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Logo } from "@/components/Logo";
import { locales, type Locale } from "@/lib/i18n";
import { RESERVATIONS_ENABLED } from "@/lib/features";

export type HeaderViewer = { name: string; role: "ADMIN" | "CUSTOMER" } | null;

const LOCATION_WHISPER: Record<Locale, string> = {
  fr: "Bruxelles · Place de la Monnaie",
  nl: "Brussel · Muntplaats",
  en: "Brussels · Place de la Monnaie",
};

export function SiteHeader({
  locale,
  notice,
  viewer,
  reservationsEnabled = RESERVATIONS_ENABLED,
  labels,
}: {
  locale: Locale;
  notice: string | null;
  viewer: HeaderViewer;
  reservationsEnabled?: boolean;
  labels: {
    home: string;
    services: string;
    about: string;
    aboutMe: string;
    gallery: string;
    contact: string;
    book: string;
    signIn: string;
    myAccount: string;
    adminLink: string;
    logout: string;
    menu: string;
    close: string;
  };
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const links = [
    ["services", labels.services],
    ["about", labels.about],
    ["about-me", labels.aboutMe],
    ["gallery", labels.gallery],
    ["contact", labels.contact],
  ] as const;

  const accountHref = viewer?.role === "ADMIN" ? "/admin" : `/${locale}/account`;
  const accountLabel = viewer ? (viewer.role === "ADMIN" ? labels.adminLink : labels.myAccount) : labels.signIn;

  function hrefFor(next: Locale) {
    const parts = pathname.split("/");
    parts[1] = next;
    return parts.join("/") || `/${next}`;
  }

  function active(path: string) {
    return pathname === `/${locale}${path}` || pathname.startsWith(`/${locale}${path}/`);
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = `/${locale}`;
  }

  function renderLangs(compact = false) {
    return (
      <div className="flex items-center" role="group" aria-label="Langue / Taal / Language">
        {locales.map((item, idx) => (
          <span key={item} className="inline-flex items-center">
            {idx > 0 ? (
              <span
                className={compact ? "mx-1.5 text-[10px] text-[#b69362]/55" : "mx-2.5 text-[10px] text-[#b69362]/60"}
                aria-hidden="true"
              >
                ·
              </span>
            ) : null}
            <Link
              href={hrefFor(item)}
              hrefLang={item}
              onClick={() => {
                try {
                  document.cookie = `lss_locale=${item};path=/;max-age=31536000;samesite=lax`;
                } catch {
                  /* cookies blocked */
                }
                setOpen(false);
              }}
              className={`inline-flex items-center whitespace-nowrap transition-colors ${
                compact ? "min-h-10 px-1 text-[11px] tracking-[0.2em]" : "py-1 text-[10.5px] tracking-[0.22em]"
              } ${
                item === locale
                  ? "border-b border-[#735334] font-semibold text-[#5b4027]"
                  : "font-medium text-[#5c4c3c]/75 hover:text-[#2a2017]"
              }`}
              aria-current={item === locale ? "true" : undefined}
            >
              {item.toUpperCase()}
            </Link>
          </span>
        ))}
      </div>
    );
  }

  return (
    <header className="site-header sticky top-0 z-40">
      {notice ? (
        <p className="bg-[#1e1711] px-4 py-2 text-center text-[11px] tracking-[0.06em] leading-relaxed text-[#f7f1e8]">
          {notice}
        </p>
      ) : null}

      {/* Tier 1: Ultra-luxury utility micro-bar (desktop lg+) */}
      <div className="hidden border-b border-[#b69362]/20 bg-[#f6efe5]/55 lg:block">
        <div className="mx-auto flex h-10 max-w-7xl items-center justify-between gap-8 px-8 xl:px-10">
          <div className="flex shrink-0 items-center">{renderLangs(false)}</div>

          <p className="pointer-events-none hidden select-none whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.3em] text-[#6e5a44]/85 xl:block">
            {LOCATION_WHISPER[locale]}
          </p>

          <div className="flex shrink-0 items-center gap-4">
            <Link
              href={viewer ? accountHref : `/${locale}/account/login`}
              className={`whitespace-nowrap text-[10.5px] font-medium uppercase tracking-[0.22em] transition-colors ${
                active("/account/login") && !viewer
                  ? "border-b border-[#735334] pb-0.5 text-[#5b4027]"
                  : "text-[#3d3126]/85 hover:text-[#735334]"
              }`}
            >
              {accountLabel}
            </Link>
            {viewer ? (
              <>
                <span className="h-3 w-px bg-[#b69362]/45" aria-hidden="true" />
                <button
                  type="button"
                  className="whitespace-nowrap text-[10.5px] font-medium uppercase tracking-[0.22em] text-[#5c4c3c]/75 transition-colors hover:text-[#2a2017]"
                  onClick={() => void logout()}
                >
                  {labels.logout}
                </button>
              </>
            ) : null}
          </div>
        </div>
      </div>

      {/* Tier 2: Main editorial navigation bar */}
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-6 px-4 sm:h-[82px] sm:px-6 lg:h-[84px] lg:gap-8 lg:px-8 xl:h-[90px] xl:px-10">
        <Link href={`/${locale}`} className="site-logo-link shrink-0 py-1.5" aria-label="Level Skin Studio">
          <Logo className="site-logo h-[44px] w-auto sm:h-[48px] lg:h-[52px] xl:h-[58px]" />
        </Link>

        <nav
          className="hidden min-w-0 flex-1 items-center justify-center gap-6 lg:flex xl:gap-11"
          aria-label="Principale"
        >
          {links.map(([path, label]) => (
            <Link
              key={path}
              href={`/${locale}/${path}`}
              className={`nav-link inline-flex min-h-11 shrink-0 items-center whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.2em] transition-colors xl:text-[11.5px] xl:tracking-[0.22em] ${
                active(`/${path}`) ? "text-[#1e1711]" : "text-[#3a2f24]/80 hover:text-[#1e1711]"
              }`}
              aria-current={active(`/${path}`) ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-3 sm:gap-4">
          <div className="hidden sm:block lg:hidden">{renderLangs(true)}</div>

          {reservationsEnabled ? (
            <Link
              href={`/${locale}/booking`}
              className="btn-lux-cta hidden shrink-0 whitespace-nowrap sm:inline-flex"
            >
              {labels.book}
            </Link>
          ) : (
            <Link
              href={`/${locale}/contact`}
              className="btn-lux-cta hidden shrink-0 whitespace-nowrap sm:inline-flex"
            >
              {labels.contact}
            </Link>
          )}

          <button
            type="button"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-[#b69362]/45 bg-[#fbf7f2]/70 transition-colors hover:border-[#735334] lg:hidden"
            aria-expanded={open}
            aria-label={open ? labels.close : labels.menu}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="flex w-[18px] flex-col gap-[5px]" aria-hidden="true">
              <span className="h-px bg-[#2a2017]" />
              <span className="h-px bg-[#2a2017]" />
              <span className="h-px w-3 self-end bg-[#735334]" />
            </span>
          </button>
        </div>
      </div>

      {open && mounted
        ? createPortal(
            <div className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[#f8f3eb]/98 px-6 pb-12 pt-5 backdrop-blur-xl lg:hidden">
              <div className="flex items-center justify-between border-b border-[#b69362]/25 pb-4">
                <Link href={`/${locale}`} onClick={() => setOpen(false)} aria-label="Level Skin Studio">
                  <Logo className="h-[46px] w-auto" />
                </Link>
                <button
                  type="button"
                  className="inline-flex h-11 items-center px-2 text-[11px] font-medium uppercase tracking-[0.22em] text-[#3a2f24]"
                  onClick={() => setOpen(false)}
                >
                  {labels.close}
                </button>
              </div>

              <div className="mt-5 flex items-center justify-between border-b border-[#b69362]/18 pb-4">
                <span className="text-[10px] uppercase tracking-[0.24em] text-[#735334]/80">
                  {LOCATION_WHISPER[locale]}
                </span>
                <div>{renderLangs(true)}</div>
              </div>

              <nav className="mt-4 flex flex-col divide-y divide-[#b69362]/18">
                <Link
                  href={`/${locale}`}
                  onClick={() => setOpen(false)}
                  className="inline-flex min-h-[3.5rem] items-center font-serif text-[2rem] tracking-[-0.01em] text-[#1e1711]"
                >
                  {labels.home}
                </Link>
                {links.map(([path, label]) => (
                  <Link
                    key={path}
                    href={`/${locale}/${path}`}
                    onClick={() => setOpen(false)}
                    className={`inline-flex min-h-[3.5rem] items-center font-serif text-[2rem] tracking-[-0.01em] ${
                      active(`/${path}`) ? "text-[#735334]" : "text-[#1e1711]"
                    }`}
                  >
                    {label}
                  </Link>
                ))}
                <Link
                  href={viewer ? accountHref : `/${locale}/account/login`}
                  onClick={() => setOpen(false)}
                  className="inline-flex min-h-[3.5rem] items-center text-[12px] font-medium uppercase tracking-[0.24em] text-[#5b4027]"
                >
                  {accountLabel}
                </Link>
              </nav>

              <div className="mt-8 flex flex-col gap-3">
                {reservationsEnabled ? (
                  <Link href={`/${locale}/booking`} onClick={() => setOpen(false)} className="btn w-full">
                    {labels.book}
                  </Link>
                ) : null}
                {viewer ? (
                  <button type="button" className="btn-ghost btn w-full" onClick={() => void logout()}>
                    {labels.logout}
                  </button>
                ) : null}
              </div>
            </div>,
            document.body,
          )
        : null}
    </header>
  );
}
