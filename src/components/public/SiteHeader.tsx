"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Logo } from "@/components/Logo";
import { locales, type Locale } from "@/lib/i18n";
import { RESERVATIONS_ENABLED } from "@/lib/features";

export type HeaderViewer = { name: string; role: "ADMIN" | "CUSTOMER" } | null;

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

  const langs = (
    <div className="flex items-center gap-1 text-[13px] font-medium tracking-[0.14em]">
      {locales.map((item) => (
        <Link
          key={item}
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
          className={`inline-flex h-11 w-11 items-center justify-center ${item === locale ? "text-ink underline underline-offset-4" : "text-ink/85 hover:text-ink"}`}
          aria-current={item === locale ? "true" : undefined}
        >
          {item.toUpperCase()}
        </Link>
      ))}
    </div>
  );

  return (
    <header className="site-header sticky top-0 z-40 border-b border-line/80 bg-paper/90 backdrop-blur-md">
      {notice ? (
        <p className="bg-ink px-4 py-2 text-center text-[11px] leading-relaxed text-paper">{notice}</p>
      ) : null}
      <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 sm:px-5">
        <Link href={`/${locale}`} className="shrink-0" aria-label="Level Skin Studio">
          <Logo className="site-logo h-[8rem] w-[8rem] sm:h-[9rem] sm:w-[9rem] xl:h-[11.5rem] xl:w-[11.5rem]" />
        </Link>
        <nav className="hidden min-w-0 flex-1 items-center justify-center gap-4 px-3 xl:flex" aria-label="Principale">
          {links.map(([path, label]) => (
            <Link
              key={path}
              href={`/${locale}/${path}`}
              className={`nav-link inline-flex min-h-11 items-center whitespace-nowrap text-[13px] font-medium uppercase tracking-[0.13em] ${active(`/${path}`) ? "text-ink" : "text-ink/85 hover:text-ink"}`}
              aria-current={active(`/${path}`) ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1 sm:gap-2">
          <div className="hidden sm:block">{langs}</div>
          <Link
            href={viewer ? accountHref : `/${locale}/account/login`}
            className={`hidden min-h-11 items-center px-2 text-[13px] font-medium uppercase tracking-[0.14em] md:inline-flex ${active("/account/login") && !viewer ? "text-ink underline underline-offset-4" : "text-ink/85 hover:text-ink"}`}
          >
            {accountLabel}
          </Link>
          {viewer ? (
            <button type="button" className="hidden min-h-11 px-2 text-[12px] font-medium uppercase tracking-[0.14em] text-ink/75 hover:text-ink xl:inline" onClick={() => void logout()}>
              {labels.logout}
            </button>
          ) : null}
          {reservationsEnabled ? (
          <Link href={`/${locale}/booking`} className="btn hidden px-3 md:inline-flex">
            {labels.book}
          </Link>
          ) : (
          <Link href={`/${locale}/contact`} className="btn hidden px-3 md:inline-flex">
            {labels.contact}
          </Link>
          )}
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center border border-line xl:hidden"
            aria-expanded={open}
            aria-label={open ? labels.close : labels.menu}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="flex w-4 flex-col gap-1.5" aria-hidden="true">
              <span className="h-px bg-ink" />
              <span className="h-px bg-ink" />
              <span className="h-px bg-ink" />
            </span>
          </button>
        </div>
      </div>
      {open && mounted
        ? createPortal(
        <div className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-paper px-5 pb-12 pt-4 xl:hidden">
          <div className="flex items-center justify-between">
            <Logo className="h-[8rem] w-[8rem]" />
            <button type="button" className="inline-flex h-11 items-center px-3 text-[13px] font-medium uppercase tracking-[0.18em]" onClick={() => setOpen(false)}>
              {labels.close}
            </button>
          </div>
          <div className="mt-6 sm:hidden">{langs}</div>
          <nav className="mt-8 flex flex-col">
            <Link href={viewer ? accountHref : `/${locale}/account/login`} onClick={() => setOpen(false)} className="inline-flex min-h-14 items-center font-serif text-4xl">
              {accountLabel}
            </Link>
            <Link href={`/${locale}`} onClick={() => setOpen(false)} className="inline-flex min-h-14 items-center font-serif text-4xl">
              {labels.home}
            </Link>
            {links.map(([path, label]) => (
              <Link key={path} href={`/${locale}/${path}`} onClick={() => setOpen(false)} className="inline-flex min-h-14 items-center font-serif text-4xl">
                {label}
              </Link>
            ))}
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
