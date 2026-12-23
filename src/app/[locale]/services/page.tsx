import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ServiceText, techChips } from "@/components/public/ServiceText";
import { ServicesNav } from "@/components/public/ServicesNav";
import { CategoryIcon, IconArrowRight, IconArrowUpRight, IconScan } from "@/components/public/LuxuryIcons";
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

function splitCategory(title: string) {
  const m = title.match(/^\s*(\d{1,2})\s*[.)]\s*(.+)$/);
  return m ? { num: m[1].padStart(2, "0"), label: m[2].trim() } : { num: "", label: title };
}

const NAV_LABEL: Record<string, string> = { fr: "Catégories de soins", nl: "Behandelingscategorieën", en: "Treatment categories" };

export default async function ServicesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [services, content] = await Promise.all([
    prisma.service.findMany({ where: { active: true }, orderBy: [{ sortOrder: "asc" }] }),
    getContent(),
  ]);
  const categories = [...new Set(services.map((service) => service.categoryFr))];
  const reservationsOn = content.settings.reservationsEnabled;
  const page = content.copy.servicesPage;
  const navItems = categories.map((categoryFr, i) => {
    const first = services.find((service) => service.categoryFr === categoryFr)!;
    const parts = splitCategory(l3(locale, first.categoryFr, first.categoryNl, first.categoryEn));
    return { id: "cat-" + (i + 1), num: parts.num || padIndex(i), label: parts.label };
  });
  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-12 sm:px-6 md:pt-20">
      <div className="max-w-3xl">
        <p className="eyebrow eyebrow-dash rise">{page.brand[locale] || content.copy.meta.services[locale]}</p>
        <h1 className="rise rise-delay mt-5 font-serif text-4xl leading-[0.95] sm:text-5xl xl:text-7xl">
          {page.tagline[locale] || content.copy.home.servicesTitle[locale]}
        </h1>
        <span className="lux-rule mt-7" aria-hidden="true" />
        <ServiceText text={page.lede[locale]} className="rise rise-delay-2 mt-6 max-w-2xl text-base leading-relaxed text-mute" />
      </div>
      {services.length === 0 ? <p className="mt-12">{page.empty[locale]}</p> : null}
      <ServicesNav items={navItems} label={NAV_LABEL[locale]} />
      {categories.map((categoryFr, catIndex) => {
        const list = services.filter((service) => service.categoryFr === categoryFr);
        const first = list[0];
        const note = content.categoryBlocks.find((block) => block.matchFr === categoryFr);
        const title = l3(locale, first.categoryFr, first.categoryNl, first.categoryEn);
        const parts = splitCategory(title);
        return (
          <section key={categoryFr} id={"cat-" + (catIndex + 1)} className="svc-section mt-20 md:mt-28">
            <span className="svc-bignum" aria-hidden="true">{parts.num || padIndex(catIndex)}</span>
            <header className="lss-reveal relative z-[1] flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-7">
              <span className="lux-medallion lux-medallion-lg">
                <CategoryIcon index={catIndex} size={28} />
              </span>
              <div className="min-w-0">
                {note?.kicker?.[locale] ? <p className="eyebrow">{note.kicker[locale]}</p> : null}
                <h2 className="mt-2 font-serif text-3xl leading-[1.05] sm:text-4xl lg:text-5xl">
                  {parts.num ? <span className="mr-3 text-[#b69362]">{parts.num}.</span> : null}
                  {parts.label}
                </h2>
                <span className="lux-rule mt-5" aria-hidden="true" />
                {note?.intro?.[locale] ? <p className="mt-5 max-w-2xl text-base leading-relaxed text-mute">{note.intro[locale]}</p> : null}
              </div>
            </header>
            <div className="relative z-[1] mt-10 grid gap-6">
              {list.map((service, index) => {
                const points = l3(locale, service.pointsFr, service.pointsNl, service.pointsEn)
                  .split("\n")
                  .map((point) => point.trim())
                  .filter(Boolean);
                const desc = l3(locale, service.descriptionFr, service.descriptionNl, service.descriptionEn);
                const chips = techChips([service.descriptionFr, service.descriptionNl, service.descriptionEn], locale);
                if (service.slug === "diagnostic-peau-personnalise") {
                  return (
                    <article key={service.id} className="svc-info lux-glass-strong lss-reveal relative overflow-hidden p-6 sm:p-9 md:p-11">
                      <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#c5a880]/80 to-transparent" aria-hidden="true" />
                      <div className="flex flex-col gap-5 sm:flex-row sm:gap-7">
                        <span className="lux-medallion lux-medallion-lg">
                          <IconScan size={28} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-serif text-2xl leading-tight sm:text-3xl md:text-4xl">{l3(locale, service.nameFr, service.nameNl, service.nameEn)}</h3>
                          <span className="lux-rule mt-5" aria-hidden="true" />
                          <ServiceText text={desc} className="mt-5 max-w-2xl text-base leading-relaxed text-ink-soft" />
                          <Link href={"/" + locale + "/contact"} className="lux-link group mt-6">
                            <span>{reservationsPausedCopy.contact[locale]}</span>
                            <IconArrowRight size={15} className="lux-arrow" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                }
                return (
                <article
                  key={service.id}
                  className="svc-card lux-glass lss-reveal group grid min-w-0 gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center"
                >
                  <div className="min-w-0">
                    <p className="svc-index">{padIndex(index)} <span aria-hidden="true">—</span></p>
                    <h3 className="mt-2 font-serif text-2xl leading-tight sm:text-3xl">{l3(locale, service.nameFr, service.nameNl, service.nameEn)}</h3>
                    {chips.length > 0 ? (
                      <div className="lux-chips mt-4">
                        {chips.map((chip) => (
                          <span key={chip} className="lux-chip">{chip}</span>
                        ))}
                      </div>
                    ) : null}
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
                    <ServiceText
                      text={desc}
                      className="mt-4 max-w-2xl text-sm leading-relaxed text-mute"
                    />
                    {service.priceCents > 0 ? (
                    <p className="lux-price mt-5"><span className="lux-price-rule" aria-hidden="true" />{Math.round(service.priceCents / 100)} €</p>
                    ) : null}
                  </div>
                  {reservationsOn ? (
                  <Link href={"/" + locale + "/booking?service=" + service.id} className="btn group w-full sm:w-auto">
                    {page.book[locale]}
                    <IconArrowRight size={15} className="btn-arrow" />
                  </Link>
                  ) : (
                  <Link href={"/" + locale + "/contact"} className="btn-ghost btn group w-full sm:w-auto">
                    {reservationsPausedCopy.contact[locale]}
                    <IconArrowUpRight size={15} className="btn-arrow" />
                  </Link>
                  )}
                </article>
                );
              })}
            </div>
            {note?.note?.[locale] ? <p className="lss-reveal mt-6 max-w-2xl text-sm leading-relaxed text-mute">{note.note[locale]}</p> : null}
          </section>
        );
      })}
      {page.closing1[locale] || page.closing2[locale] ? (
        <aside className="lss-reveal lux-glass-strong mt-20 px-6 py-10 text-center sm:px-12 md:mt-28 md:py-14">
          <span className="lux-rule lux-rule-center" aria-hidden="true" />
          {page.closing1[locale] ? <p className="mx-auto mt-7 max-w-2xl text-base leading-relaxed text-ink-soft">{page.closing1[locale]}</p> : null}
          {page.closing2[locale] ? <p className="mx-auto mt-5 max-w-2xl font-serif text-2xl leading-snug sm:text-3xl">{page.closing2[locale]}</p> : null}
          <Link href={"/" + locale + "/contact"} className="btn mt-8">
            {reservationsPausedCopy.contact[locale]}
            <IconArrowRight size={15} className="btn-arrow" />
          </Link>
        </aside>
      ) : null}
    </div>
  );
}
