import Link from "next/link";
import { Logo } from "@/components/Logo";
import { hourLines, type HourRow } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import { RESERVATIONS_ENABLED, SHOW_ADMIN_LINK } from "@/lib/features";
import { IconClock, IconInstagram, IconMail, IconMapPin, IconPhone } from "@/components/public/LuxuryIcons";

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
    <footer className="site-footer">
      <div className="mx-auto h-px max-w-6xl bg-gradient-to-r from-transparent via-[#c5a880]/70 to-transparent" aria-hidden="true" />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 xl:grid-cols-4">
        <div>
          <Logo className="h-[7.5rem] w-[7.5rem] sm:h-36 sm:w-36" />
          {labels.note ? <p className="mt-2 max-w-xs text-sm leading-relaxed text-mute">{labels.note}</p> : null}
        </div>
        <div>
          <p className="eyebrow">{labels.visit}</p>
          <p className="mt-4 flex items-start gap-2.5 text-sm leading-relaxed">
            <IconMapPin size={17} className="mt-0.5 shrink-0 text-[#9a7a4e]" />
            <span>
              {address}
              <br />
              {postalCity}
            </span>
          </p>
          {phoneDisplay ? (
          <a className="mt-3 flex items-center gap-2.5 text-sm hover:text-[#8a6a40]" href={`tel:${phoneTel}`}>
            <IconPhone size={17} className="shrink-0 text-[#9a7a4e]" />
            {phoneDisplay}
          </a>
          ) : null}
          <a className="mt-2 flex items-center gap-2.5 text-sm hover:text-[#8a6a40]" href={`mailto:${email}`}>
            <IconMail size={17} className="shrink-0 text-[#9a7a4e]" />
            {email}
          </a>
          {instagram ? (
          <a className="mt-2 flex items-center gap-2.5 text-sm hover:text-[#8a6a40]" href={instagram} target="_blank" rel="noreferrer">
            <IconInstagram size={17} className="shrink-0 text-[#9a7a4e]" />
            {instagramHandle}
          </a>
          ) : null}
        </div>
        {lines.length > 0 ? (
        <div>
          <p className="eyebrow flex items-center gap-2"><IconClock size={15} className="text-[#9a7a4e]" />{labels.hours}</p>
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
              <Link href={`/${locale}/privacy`} className="hover:text-[#8a6a40] hover:underline">
                {labels.privacy}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/cookies`} className="hover:text-[#8a6a40] hover:underline">
                {labels.cookies}
              </Link>
            </li>
            {reservationsEnabled ? (
            <li>
              <Link href={`/${locale}/account`} className="hover:text-[#8a6a40] hover:underline">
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
      <div className="border-t border-[#c5a880]/30 px-4 py-5 text-center text-[10px] tracking-[0.12em] uppercase text-mute sm:text-[11px] sm:tracking-[0.16em]">
        Level Skin Studio · Bruxelles · {labels.rights}
      </div>
    </footer>
  );
}
