import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SmartImage } from "@/components/StudioImage";
import { AboutBody } from "@/components/public/AboutBody";
import { getContent } from "@/lib/content";
import { isLocale, l3 } from "@/lib/i18n";
import { padIndex } from "@/lib/menu";
import { prisma } from "@/lib/prisma";
import { HIDE_DEMO_CONTENT, reservationsPausedCopy } from "@/lib/features";
import { CategoryIcon, IconArrowRight, IconArrowUpRight, IconMapPin, IconScan } from "@/components/public/LuxuryIcons";
import { techChips } from "@/components/public/ServiceText";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const content = await getContent();
  return { title: content.settings.studioName, description: content.hero.subtitle[locale] };
}

function splitCategory(title: string) {
  const m = title.match(/^\s*(\d{1,2})\s*[.)]\s*(.+)$/);
  return m ? { num: m[1].padStart(2, "0"), label: m[2].trim() } : { num: "", label: title };
}

const STRIP_ANALYSIS: Record<string, string> = {
  fr: "Analyse de peau personnalisée",
  nl: "Persoonlijke huidanalyse",
  en: "Personalised skin analysis",
};

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [content, services, gallery] = await Promise.all([
    getContent(),
    prisma.service.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    prisma.galleryImage.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  const categories = [...new Set(services.map((service) => service.categoryFr))];
  // Keep every photo unique on the home page: skip brand/gallery images already shown above or repeated.
  const shownOnHome = new Set<string>([content.hero.image, "/media/meso/melan-tran3x.jpg", content.about.image]);
  for (const categoryFr of categories) {
    const first = services.find((service) => service.categoryFr === categoryFr);
    if (first?.imageUrl) shownOnHome.add(first.imageUrl);
  }
  const brandImages = content.brands.images.filter((src) => (shownOnHome.has(src) ? false : (shownOnHome.add(src), true)));
  const portraitUrls = new Set([
    "/media/studio/portrait.jpg",
    "/media/le-studio-portrait.jpg",
    "/media/le-studio.jpg",
    "/media/salon-rituel-vapeur.jpg",
    "/media/busra-portrait.jpg",
    "/media/meso/melan-130.jpg",
    "/media/meso/sun-mist.jpg",
  ]);
  const homeGallery = gallery
    .filter((image) => !portraitUrls.has(image.url))
    .filter((image) => (shownOnHome.has(image.url) ? false : (shownOnHome.add(image.url), true)))
    .slice(0, 3);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BeautySalon",
    name: content.settings.studioName,
    image: content.hero.image,
    telephone: content.contact.phoneTel,
    email: content.contact.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: content.contact.address,
      addressLocality: content.contact.postalCity,
      addressCountry: "BE",
    },
  };

  const reservationsOn = content.settings.reservationsEnabled;
  // Expertise strip: only facts that appear in the studio's own treatment texts / address.
  const allText = services.map((s) => s.descriptionFr + " " + s.descriptionNl + " " + s.descriptionEn + " " + s.categoryFr).join(" ");
  const strip: string[] = [];
  if (/esth[ée]skin/i.test(allText)) strip.push(/corpoderm/i.test(content.categoryBlocks.map((b) => b.kicker?.fr ?? "").join(" ")) ? "EsthéSkin® by Corpoderm" : "EsthéSkin®");
  if (/mesoestetic/i.test(allText)) strip.push("Mesoestetic®");
  if (/\bLED\b/i.test(allText)) strip.push(locale === "nl" ? "LED-therapie" : locale === "en" ? "LED therapy" : "Thérapie LED");
  if (/analyse|diagnostic/i.test(allText)) strip.push(STRIP_ANALYSIS[locale]);
  if (/bruxelles/i.test(content.contact.postalCity)) strip.push("Bruxelles");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-10 sm:px-6 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] md:gap-12 md:py-20">
        <div className="min-w-0">
          <p className="rise eyebrow eyebrow-dash">{content.hero.eyebrow[locale]}</p>
          <h1 className="rise rise-delay mt-5 font-serif text-4xl font-medium leading-[0.95] sm:text-5xl xl:text-7xl">
            {content.hero.title[locale]}
          </h1>
          <span className="lux-rule rise rise-delay mt-7" aria-hidden="true" />
          <p className="rise rise-delay-2 mt-6 max-w-md text-base font-light leading-relaxed text-mute">
            {content.hero.subtitle[locale]}
          </p>
          <div className="hero-cta mt-10 flex flex-wrap gap-3">
            {reservationsOn ? (
            <>
            <Link href={"/" + locale + "/booking"} className="btn group">
              {content.copy.home.book[locale]}
              <IconArrowRight size={15} className="btn-arrow" />
            </Link>
            <Link href={"/" + locale + "/services"} className="btn btn-ghost">
              {content.copy.home.discover[locale]}
            </Link>
            </>
            ) : (
            <>
            <Link href={"/" + locale + "/services"} className="btn group">
              {reservationsPausedCopy.services[locale]}
              <IconArrowRight size={15} className="btn-arrow" />
            </Link>
            <Link href={"/" + locale + "/contact"} className="btn btn-ghost">
              {reservationsPausedCopy.contact[locale]}
            </Link>
            </>
            )}
          </div>
        </div>
        <div className="lux-hero-media lux-portrait mx-auto w-full max-w-md">
          <div className="lux-frame">
            <SmartImage
              src={content.hero.image}
              alt={content.hero.imageAlt[locale]}
              priority
              sizes="(min-width: 768px) 46vw, 100vw"
            />
          </div>
        </div>
      </section>

      {strip.length > 1 ? (
        <div className="lux-strip">
          <ul className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
            {strip.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-28">
        <div className="lss-reveal flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="eyebrow eyebrow-dash">{content.copy.home.servicesEyebrow[locale]}</p>
            <h2 className="mt-4 font-serif text-4xl md:text-6xl">{content.copy.home.servicesTitle[locale]}</h2>
            <span className="lux-rule mt-6" aria-hidden="true" />
          </div>
          <Link href={"/" + locale + "/services"} className="lux-link group">
            <span>{content.copy.home.allServices[locale]}</span>
            <IconArrowUpRight size={15} className="lux-arrow" />
          </Link>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          {categories.map((categoryFr, catIndex) => {
            const list = services.filter((service) => service.categoryFr === categoryFr);
            const first = list[0];
            const note = content.categoryBlocks.find((block) => block.matchFr === categoryFr);
            const parts = splitCategory(l3(locale, first.categoryFr, first.categoryNl, first.categoryEn));
            const chips = techChips(list.map((s) => s.descriptionFr + " " + s.descriptionNl + " " + s.descriptionEn), locale);
            return (
              <article key={categoryFr} className="pillar-card lux-glass group">
                <span className="pillar-bignum" aria-hidden="true">{parts.num || padIndex(catIndex)}</span>
                <div className="flex flex-1 flex-col p-5 sm:p-7">
                  <div className="flex items-start gap-4">
                    <span className="lux-medallion">
                      <CategoryIcon index={catIndex} size={24} />
                    </span>
                    <div className="min-w-0 flex-1">
                      {note?.kicker?.[locale] ? <p className="eyebrow">{note.kicker[locale]}</p> : null}
                      <h3 className="mt-1.5 font-serif text-2xl leading-tight sm:text-3xl">{parts.label}</h3>
                    </div>
                  </div>
                  {note?.intro?.[locale] ? <p className="mt-4 max-w-xl text-sm leading-relaxed text-mute">{note.intro[locale]}</p> : null}
                  {chips.length > 0 ? (
                    <div className="lux-chips mt-4">
                      {chips.map((chip) => (
                        <span key={chip} className="lux-chip">{chip}</span>
                      ))}
                    </div>
                  ) : null}
                  <ol className="mt-5 divide-y divide-[#c5a880]/30 border-y border-[#c5a880]/30">
                    {list.map((service, index) => (
                      <li key={service.id}>
                        <ServiceRowLink enabled={reservationsOn} href={"/" + locale + "/booking?service=" + service.id} className="grid min-h-11 grid-cols-[2.4rem_minmax(0,1fr)] items-baseline gap-x-2 py-3">
                          {service.slug === "diagnostic-peau-personnalise" ? (
                            <span className="inline-flex pt-0.5 text-[#9a7a4e]"><IconScan size={17} /></span>
                          ) : (
                            <span className="svc-index text-[0.8rem]">{padIndex(index)}</span>
                          )}
                          <span className="flex items-baseline justify-between gap-3">
                            <span className="font-serif text-lg leading-tight sm:text-xl">{l3(locale, service.nameFr, service.nameNl, service.nameEn)}</span>
                            {service.priceCents > 0 ? (
                              <span className="lux-price lux-price-sm shrink-0">{Math.round(service.priceCents / 100)} €</span>
                            ) : null}
                          </span>
                        </ServiceRowLink>
                      </li>
                    ))}
                  </ol>
                  {note?.note?.[locale] ? <p className="mt-4 text-sm text-mute">{note.note[locale]}</p> : null}
                  <div className="mt-auto pt-5">
                    <Link href={"/" + locale + "/services#cat-" + (catIndex + 1)} className="lux-link group">
                      <span>{content.copy.home.allServices[locale]}</span>
                      <IconArrowRight size={15} className="lux-arrow" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="border-y border-[#c5a880]/25 bg-cream/45 backdrop-blur-[2px]">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 md:py-28">
          <div className="lss-reveal lux-portrait mx-auto w-full max-w-md">
            <div className="lux-frame">
              <SmartImage src={content.about.image} alt={content.about.imageAlt[locale]} sizes="(min-width: 768px) 46vw, 100vw" className="aspect-[2/3] object-cover object-[center_12%]" />
            </div>
            <span className="lux-badge">
              <IconMapPin size={14} className="text-[#9a7a4e]" />
              {content.contact.address}
            </span>
          </div>
          <div className="lss-reveal">
            <h2 className="mt-4 font-serif text-4xl leading-[1] md:text-5xl xl:text-6xl">{content.about.title[locale]}</h2>
            <span className="lux-rule mt-6" aria-hidden="true" />
            <AboutBody text={content.about.body[locale]} className="mt-6 text-base leading-relaxed text-ink-soft" />
            <Link href={"/" + locale + "/about"} className="btn-ghost btn group mt-8">
              {content.copy.nav.about[locale]}
              <IconArrowRight size={15} className="btn-arrow" />
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-28">
        <div className="lss-reveal">
          <p className="eyebrow eyebrow-dash">{content.brands.eyebrow[locale]}</p>
          <h2 className="mt-4 max-w-3xl font-serif text-4xl leading-[1] md:text-5xl xl:text-6xl">{content.brands.title[locale]}</h2>
          <span className="lux-rule mt-6" aria-hidden="true" />
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-mute">{content.brands.text[locale]}</p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {brandImages.map((src) => (
            <div key={src} className="lss-reveal lux-frame group">
              <SmartImage src={src} alt={content.brands.title[locale]} sizes="(min-width: 768px) 46vw, 100vw" />
            </div>
          ))}
        </div>
      </section>

      {!HIDE_DEMO_CONTENT && content.testimonials.length > 0 ? (
      <section className="mx-auto max-w-6xl px-6 py-24 md:py-32">
        <p className="eyebrow">{content.copy.home.stories[locale]}</p>
        <div className="mt-10 grid gap-12 md:grid-cols-3">
          {content.testimonials.map((item) => (
            <figure key={item.name}>
              <blockquote className="font-serif text-3xl leading-snug">“{item.quote[locale]}”</blockquote>
              <figcaption className="mt-6 text-sm">
                {item.name}
                <span className="mt-1 block text-mute">{item.role[locale]}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
      ) : null}

      {homeGallery.length > 0 ? (
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <div className="lss-reveal flex flex-col items-start gap-3 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="font-serif text-4xl md:text-5xl">{content.copy.home.gallery[locale]}</h2>
            <Link href={"/" + locale + "/gallery"} className="lux-link group">
              <span>{content.copy.home.seeGallery[locale]}</span>
              <IconArrowUpRight size={15} className="lux-arrow" />
            </Link>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {homeGallery.map((image) => (
              <Link key={image.id} href={"/" + locale + "/gallery"} className="lss-reveal lux-frame group block">
                <SmartImage src={image.url} alt={l3(locale, image.altFr, image.altNl, image.altEn)} sizes="(min-width: 768px) 30vw, 100vw" />
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="px-4 pb-20 sm:px-6 md:pb-28">
        <div className="lss-reveal lux-glass-strong mx-auto flex max-w-6xl flex-col items-start gap-8 px-6 py-12 sm:px-10 md:flex-row md:items-end md:justify-between md:px-14 md:py-16">
          <div className="min-w-0">
            <span className="lux-rule" aria-hidden="true" />
            <h2 className="mt-6 font-serif text-4xl leading-[0.95] sm:text-5xl md:text-6xl">{content.copy.home.ctaTitle[locale]}</h2>
            <p className="mt-4 max-w-md text-mute">{content.copy.home.ctaText[locale]}</p>
          </div>
          {reservationsOn ? (
          <Link href={"/" + locale + "/booking"} className="btn group">
            {content.copy.home.book[locale]}
            <IconArrowRight size={15} className="btn-arrow" />
          </Link>
          ) : (
          <Link href={"/" + locale + "/contact"} className="btn group">
            {reservationsPausedCopy.contact[locale]}
            <IconArrowRight size={15} className="btn-arrow" />
          </Link>
          )}
        </div>
      </section>
    </>
  );
}

/** Service row: links to booking when reservations are active, plain row while they are passive. */
function ServiceRowLink({ enabled, href, className, children }: { enabled: boolean; href: string; className: string; children: React.ReactNode }) {
  if (!enabled) return <div className={className}>{children}</div>;
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
