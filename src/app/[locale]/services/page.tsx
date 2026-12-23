import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SmartImage } from "@/components/StudioImage";
import { RichText } from "@/components/public/RichText";
import { getContent } from "@/lib/content";
import { isLocale, l3 } from "@/lib/i18n";
import { padIndex } from "@/lib/menu";
import { prisma } from "@/lib/prisma";
import { reservationsPausedCopy } from "@/lib/features";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const content = await getContent();
  return { title: content.copy.meta.services[locale] };
}

export default async function ServicesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [services, content] = await Promise.all([
    prisma.service.findMany({ where: { active: true }, orderBy: [{ sortOrder: "asc" }] }),
    getContent(),
  ]);
  const categories = [...new Set(services.map((service) => service.categoryFr))];
  const seenImages = new Set<string>();
  const shownImage = new Map<string, boolean>();
  for (const service of services) {
    const dup = !!service.imageUrl && seenImages.has(service.imageUrl);
    if (service.imageUrl) seenImages.add(service.imageUrl);
    shownImage.set(service.id, !dup);
  }

  const reservationsOn = content.settings.reservationsEnabled;
  const page = content.copy.servicesPage;
  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-12 sm:px-6 md:pt-20">
      <p className="eyebrow">{page.brand[locale] || content.copy.meta.services[locale]}</p>
      <h1 className="mt-3 max-w-3xl font-serif text-4xl leading-[0.95] sm:text-5xl xl:text-7xl">
        {page.tagline[locale] || content.copy.home.servicesTitle[locale]}
      </h1>
      <RichText text={page.lede[locale]} className="mt-6 max-w-2xl text-base leading-relaxed text-mute" />
      {services.length === 0 ? <p className="mt-12">{page.empty[locale]}</p> : null}
      {categories.map((categoryFr) => {
        const list = services.filter((service) => service.categoryFr === categoryFr);
        const first = list[0];
        const note = content.categoryBlocks.find((block) => block.matchFr === categoryFr);
        const title = l3(locale, first.categoryFr, first.categoryNl, first.categoryEn);
        return (
          <section key={categoryFr} className="mt-20">
            {note?.kicker?.[locale] ? <p className="eyebrow">{note.kicker[locale]}</p> : null}
            <h2 className="mt-3 font-serif text-3xl leading-[1.05] sm:text-4xl lg:text-5xl">{title}</h2>
            {note?.intro?.[locale] ? <p className="mt-5 max-w-2xl text-base leading-relaxed text-mute">{note.intro[locale]}</p> : null}
            <div className="mt-8 divide-y divide-line border-y border-line">
              {list.map((service, index) => {
                const points = l3(locale, service.pointsFr, service.pointsNl, service.pointsEn)
                  .split("\n")
                  .map((point) => point.trim())
                  .filter(Boolean);
                return (
                <article key={service.id} className="grid min-w-0 gap-6 py-8 lg:grid-cols-[minmax(0,200px)_minmax(0,1fr)_auto] lg:items-center">
                  {service.imageUrl && shownImage.get(service.id) ? (
                    <SmartImage
                      src={service.imageUrl}
                      alt={l3(locale, service.nameFr, service.nameNl, service.nameEn)}
                      sizes="200px"
                      className="bg-cream"
                    />
                  ) : (
                    <span />
                  )}
                  <div>
                    <p className="text-[11px] font-medium tracking-[0.22em] text-mute">{padIndex(index)} —</p>
                    <h3 className="mt-2 font-serif text-2xl leading-tight sm:text-3xl">{l3(locale, service.nameFr, service.nameNl, service.nameEn)}</h3>
                    {points.length > 0 ? (
                      <>
                        <p className="mt-3 text-sm text-mute">{page.concerns[locale]}</p>
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-mute">
                          {points.map((point) => (
                            <li key={point}>{point}</li>
                          ))}
                        </ul>
                      </>
                    ) : null}
                    <RichText
                      text={l3(locale, service.descriptionFr, service.descriptionNl, service.descriptionEn)}
                      className="mt-3 max-w-xl text-sm leading-relaxed text-mute"
                    />
                    <p className="mt-4 text-[11px] uppercase tracking-[0.18em]">{page.consult[locale]}</p>
                  </div>
                  {reservationsOn ? (
                  <Link href={`/${locale}/booking?service=${service.id}`} className="btn w-full sm:w-auto">
                    {page.book[locale]}
                  </Link>
                  ) : (
                  <Link href={`/${locale}/contact`} className="btn-ghost btn w-full sm:w-auto">
                    {reservationsPausedCopy.contact[locale]}
                  </Link>
                  )}
                </article>
                );
              })}
            </div>
            {note?.note?.[locale] ? <p className="mt-6 max-w-2xl text-sm leading-relaxed text-mute">{note.note[locale]}</p> : null}
          </section>
        );
      })}
      {page.closing1[locale] || page.closing2[locale] ? (
        <aside className="mt-20 border-t border-line pt-10">
          {page.closing1[locale] ? <p className="max-w-2xl text-base leading-relaxed text-ink-soft">{page.closing1[locale]}</p> : null}
          {page.closing2[locale] ? <p className="mt-4 max-w-2xl font-serif text-xl leading-snug sm:text-2xl">{page.closing2[locale]}</p> : null}
          <Link href={`/${locale}/contact`} className="btn btn-ghost mt-8">
            {reservationsPausedCopy.contact[locale]}
          </Link>
        </aside>
      ) : null}
    </div>
  );
}
