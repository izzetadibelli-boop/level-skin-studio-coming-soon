import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import { CONTACT_EMAIL, reservationsPausedCopy as copy } from "@/lib/features";

/** Shown on /booking and /account routes while RESERVATIONS_ENABLED is false. */
export function ReservationsPaused({ locale }: { locale: Locale }) {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-28 pt-16 text-center sm:px-6 md:pt-24">
      <p className="eyebrow">{copy.eyebrow[locale]}</p>
      <h1 className="mt-4 font-serif text-4xl leading-[1] sm:text-5xl xl:text-6xl">{copy.title[locale]}</h1>
      <p className="mx-auto mt-6 max-w-md text-base font-light leading-relaxed text-mute">
        {copy.text[locale]}{" "}
        <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>
          {CONTACT_EMAIL}
        </a>
        .
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <a className="btn" href={`mailto:${CONTACT_EMAIL}`}>
          {copy.contact[locale]}
        </a>
        <Link className="btn-ghost btn" href={`/${locale}/services`}>
          {copy.services[locale]}
        </Link>
      </div>
    </div>
  );
}
