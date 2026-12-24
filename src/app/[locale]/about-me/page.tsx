import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SmartImage } from "@/components/StudioImage";
import { AboutMeBody } from "@/components/public/AboutMeBody";
import { getContent } from "@/lib/content";
import { isLocale } from "@/lib/i18n";
import { reservationsPausedCopy } from "@/lib/features";
import { IconArrowRight } from "@/components/public/LuxuryIcons";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const content = await getContent();
  return { title: content.aboutMe.title[locale] || content.copy.nav.aboutMe[locale] };
}

/** Standalone "About me" page (Büşra), moved out of Le Studio at the owner's request. Content is the admin-editable aboutMe bundle. */
export default async function AboutMePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const content = await getContent();
  const me = content.aboutMe;
  return (
    <div className="pb-24">
      <section id="about-me" className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-8 pt-12 sm:px-6 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:gap-16 md:pt-20">
        <div className="lux-hero-media lux-portrait mx-auto w-full max-w-sm md:max-w-md">
          <div className="lux-frame">
            <SmartImage src={me.image} alt={me.imageAlt[locale]} priority sizes="(min-width: 768px) 40vw, 100vw" className="aspect-[2/3] object-cover object-top" />
          </div>
        </div>
        <div className="rise min-w-0">
          {me.eyebrow[locale] ? <p className="eyebrow eyebrow-dash">{me.eyebrow[locale]}</p> : null}
          <h1 className="rise rise-delay mt-4 font-serif text-4xl leading-[1] sm:text-5xl xl:text-6xl">{me.title[locale]}</h1>
          <span className="lux-rule rise rise-delay mt-6" aria-hidden="true" />
          <AboutMeBody text={me.body[locale]} className="rise rise-delay-2 mt-6 text-base text-ink-soft" />
        </div>
      </section>
      <div className="mx-auto mt-10 flex max-w-6xl flex-wrap items-center gap-3 px-4 sm:px-6 md:mt-14">
        <Link href={"/" + locale + "/about"} className="btn-ghost btn group">
          {content.copy.nav.about[locale]}
          <IconArrowRight size={15} className="btn-arrow" />
        </Link>
        <Link href={"/" + locale + "/contact"} className="btn group">
          {reservationsPausedCopy.contact[locale]}
          <IconArrowRight size={15} className="btn-arrow" />
        </Link>
      </div>
    </div>
  );
}
