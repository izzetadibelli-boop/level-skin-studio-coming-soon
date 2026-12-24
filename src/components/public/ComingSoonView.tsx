import Link from "next/link";
import type { SiteBundle } from "@/lib/defaults";
import type { Locale } from "@/lib/i18n";

const locales: Locale[] = ["fr", "nl", "en"];

export function ComingSoonView({ locale, soon }: { locale: Locale; soon: SiteBundle["comingSoon"] }) {
  return (
    <div className="min-h-screen overflow-x-clip bg-paper text-ink">
      <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-6 px-5 py-6 sm:gap-10 sm:px-8 sm:py-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16 lg:py-10">
        <div className="min-w-0">
          <img src="/brand/logo.svg?v=brown2" alt="LeVEL Skin Studio" className="h-32 w-32 sm:h-40 sm:w-40" />
          <nav className="mt-4 flex gap-1 sm:mt-6" aria-label="Langue">
            {locales.map((item) => (
              <Link
                key={item}
                href={`/${item}`}
                hrefLang={item}
                className={`inline-flex h-11 w-11 items-center justify-center text-[11px] font-medium tracking-[0.16em] ${item === locale ? "text-ink" : "text-mute"}`}
                aria-current={item === locale ? "true" : undefined}
              >
                {item.toUpperCase()}
              </Link>
            ))}
          </nav>
          <p className="mt-6 eyebrow sm:mt-10">{soon.eyebrow[locale]}</p>
          <h1 className="mt-3 max-w-xl font-serif text-5xl font-medium leading-[0.92] sm:mt-4 sm:text-6xl lg:text-7xl">{soon.title[locale]}</h1>
          <p className="mt-4 max-w-md text-base font-light leading-relaxed text-ink-soft sm:mt-6 sm:text-lg">{soon.text[locale]}</p>
          <p className="mt-6 text-sm tracking-[0.08em] text-mute sm:mt-10">
            {soon.place[locale]}
            <br />
            <a className="mt-2 inline-flex min-h-11 items-center text-ink underline decoration-line underline-offset-4" href={`mailto:${soon.email}`}>
              {soon.email}
            </a>
          </p>
        </div>
        <figure className="flex min-w-0 items-center justify-center bg-cream px-4 py-6 sm:px-8">
          <img
            src={soon.image}
            alt={soon.imageAlt[locale]}
            width={900}
            height={1600}
            className="h-auto max-h-[42vh] w-auto max-w-full object-contain sm:max-h-[50vh] lg:max-h-[82vh]"
          />
        </figure>
      </div>
    </div>
  );
}
