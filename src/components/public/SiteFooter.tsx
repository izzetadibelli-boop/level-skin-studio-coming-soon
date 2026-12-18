import Link from "next/link";
import { Logo } from "@/components/Logo";
import { hourLines, type HourRow } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import { RESERVATIONS_ENABLED, SHOW_ADMIN_LINK } from "@/lib/features";

export function SiteFooter({
  locale,
  reservationsEnabled = RESERVATIONS_ENABLED,
  address,
  postalCity,
  phoneDisplay,
  phoneTel,
  email,
  instagram,
  instagramHandle,
  hours,
  labels,
}: {
  locale: Locale;
  reservationsEnabled?: boolean;
  address: string;
  postalCity: string;
  phoneDisplay: string;
  phoneTel: string;
  email: string;
  instagram: string;
  instagramHandle: string;
  hours: HourRow[];
  labels: { visit: string; hours: string; legal: string; rights: string; note: string; closed: string; account: string; privacy: string; cookies: string; admin: string };
}) {
  const lines = hourLines(hours, locale, labels.closed);
  return (
    <footer className="border-t border-line bg-cream/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 xl:grid-cols-4">
        <div>
          <Logo className="h-28 w-28" />
          {labels.note ? <p className="mt-2 max-w-xs text-sm leading-relaxed text-mute">{labels.note}</p> : null}
        </div>
        <div>
          <p className="eyebrow">{labels.visit}</p>
          <p className="mt-4 text-sm leading-relaxed">
            {address}
            <br />
            {postalCity}
          </p>
          {phoneDisplay ? (
          <a className="mt-3 block text-sm hover:underline" href={`tel:${phoneTel}`}>
            {phoneDisplay}
          </a>
          ) : null}
          <a className="mt-1 block text-sm hover:underline" href={`mailto:${email}`}>
            {email}
          </a>
          {instagram ? (
          <a className="mt-1 block text-sm hover:underline" href={instagram} target="_blank" rel="noreferrer">
            {instagramHandle}
          </a>
          ) : null}
        </div>
        {lines.length > 0 ? (
        <div>
          <p className="eyebrow">{labels.hours}</p>
          <ul className="mt-4 space-y-2 text-sm">
            {lines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
        ) : null}
        <div>
          <p className="eyebrow">{labels.legal}</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link href={`/${locale}/privacy`} className="hover:underline">
                {labels.privacy}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/cookies`} className="hover:underline">
                {labels.cookies}
              </Link>
            </li>
            {reservationsEnabled ? (
            <li>
              <Link href={`/${locale}/account`} className="hover:underline">
                {labels.account}
              </Link>
            </li>
            ) : null}
            {SHOW_ADMIN_LINK ? (
            <li>
              <Link href="/admin" className="hover:underline">
                {labels.admin}
              </Link>
            </li>
            ) : null}
          </ul>
        </div>
      </div>
      <div className="border-t border-line px-4 py-5 text-center text-[10px] tracking-[0.12em] uppercase text-mute sm:text-[11px] sm:tracking-[0.16em]">
        Level Skin Studio · Bruxelles · {labels.rights}
      </div>
    </footer>
  );
}
