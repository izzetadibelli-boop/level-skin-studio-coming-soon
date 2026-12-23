import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SmartImage } from "@/components/StudioImage";
import { AboutBody } from "@/components/public/AboutBody";
import { AboutMeBody } from "@/components/public/AboutMeBody";
import { getContent } from "@/lib/content";
import { isLocale, l3 } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { HIDE_DEMO_CONTENT, reservationsPausedCopy } from "@/lib/features";
import { IconArrowRight, IconMapPin } from "@/components/public/LuxuryIcons";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const content = await getContent();
  return { title: content.copy.meta.about[locale] };
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [content, people] = await Promise.all([
    getContent(),
    HIDE_DEMO_CONTENT ? Promise.resolve([]) : prisma.practitioner.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
  ]);
  return (
    <div className="pb-24">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-8 pt-12 sm:px-6 md:grid-cols-2 md:pt-20">
        <div className="min-w-0">
          <h1 className="rise rise-delay mt-5 font-serif text-4xl leading-[0.95] sm:text-5xl xl:text-7xl">{content.about.title[locale]}</h1>
          <span className="lux-rule mt-7" aria-hidden="true" />
          <AboutBody text={content.about.body[locale]} className="rise rise-delay-2 mt-6 space-y-0 text-base leading-relaxed text-ink-soft" />
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <span className="lux-chip">
              <IconMapPin size={13} className="-ml-0.5 text-[#9a7a4e]" />
              {content.contact.address}, {content.contact.postalCity}
            </span>
          </div>
          <Link href={"/" + locale + "/contact"} className="btn group mt-8">
            {reservationsPausedCopy.contact[locale]}
            <IconArrowRight size={15} className="btn-arrow" />
          </Link>
        </div>
        <div className="lux-hero-media lux-portrait mx-auto w-full max-w-md">
          <div className="lux-frame">
            <SmartImage src={content.about.image} alt={content.about.imageAlt[locale]} priority sizes="(min-width: 768px) 46vw, 100vw" className="aspect-[2/3] object-cover object-[center_12%]" />
          </div>
          <span className="lux-badge">
            <IconMapPin size={14} className="text-[#9a7a4e]" />
            {content.contact.address}
          </span>
        </div>
      </div>
      <section id="about-me" className="mt-16 border-y border-[#c5a880]/25 bg-cream/45 backdrop-blur-[2px] md:mt-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:gap-16 md:py-24">
          <div className="lss-reveal lux-portrait mx-auto w-full max-w-sm md:max-w-md">
            <div className="lux-frame">
              <SmartImage src={content.aboutMe.image} alt={content.aboutMe.imageAlt[locale]} sizes="(min-width: 768px) 40vw, 100vw" className="aspect-[2/3] object-cover object-top" />
            </div>
          </div>
          <div className="lss-reveal min-w-0">
            {content.aboutMe.eyebrow[locale] ? <p className="eyebrow eyebrow-dash">{content.aboutMe.eyebrow[locale]}</p> : null}
            <h2 className="mt-4 font-serif text-4xl leading-[1] md:text-5xl xl:text-6xl">{content.aboutMe.title[locale]}</h2>
            <span className="lux-rule mt-6" aria-hidden="true" />
            <AboutMeBody text={content.aboutMe.body[locale]} className="mt-6 text-base text-ink-soft" />
          </div>
        </div>
      </section>
      {people.length > 0 ? (
      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <p className="eyebrow">{content.copy.aboutPage.team[locale]}</p>
        <h2 className="mt-3 font-serif text-4xl md:text-5xl">{content.copy.aboutPage.team[locale]}</h2>
        <p className="mt-4 max-w-xl text-sm text-mute">{content.copy.aboutPage.teamLede[locale]}</p>
        <div className="mt-10 grid gap-10 md:grid-cols-2">
          {people.map((person) => (
            <article key={person.id} className="grid grid-cols-[112px_minmax(0,1fr)] gap-4 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-5">
              {person.imageUrl ? (
                <img src={person.imageUrl} alt="" className="aspect-[3/4] w-full object-cover" />
              ) : (
                <div className="grid aspect-[3/4] place-items-center bg-deep font-serif text-4xl">{person.name.slice(0, 1)}</div>
              )}
              <div>
                <h3 className="font-serif text-3xl">{person.name}</h3>
                <p className="mt-2 text-[11px] uppercase tracking-[0.18em] text-mute">{l3(locale, person.titleFr, person.titleNl, person.titleEn)}</p>
                <p className="mt-4 text-sm leading-relaxed">{l3(locale, person.bioFr, person.bioNl, person.bioEn)}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
      ) : null}
    </div>
  );
}
