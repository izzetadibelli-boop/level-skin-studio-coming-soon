import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SmartImage } from "@/components/StudioImage";
import { getContent } from "@/lib/content";
import { isLocale, l3 } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { HIDE_DEMO_CONTENT } from "@/lib/features";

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
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-8 pt-12 sm:px-6 md:grid-cols-2 md:pt-20">
        <div>
          <p className="eyebrow">{content.about.eyebrow[locale]}</p>
          <h1 className="mt-3 font-serif text-4xl leading-[0.95] sm:text-5xl xl:text-7xl">{content.about.title[locale]}</h1>
          <div className="mt-6 space-y-4 text-base leading-relaxed">
            {content.about.body[locale].split(/\n\n+/).map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </div>
        </div>
        <SmartImage src={content.about.image} alt={content.about.imageAlt[locale]} sizes="(min-width: 768px) 46vw, 100vw" className="aspect-[3/2] object-cover object-[center_20%]" />
      </div>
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
