import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SmartImage } from "@/components/StudioImage";
import { getContent } from "@/lib/content";
import { isLocale, l3 } from "@/lib/i18n";
import { padIndex } from "@/lib/menu";
import { prisma } from "@/lib/prisma";
import { HIDE_DEMO_CONTENT, reservationsPausedCopy } from "@/lib/features";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const content = await getContent();
  return { title: content.settings.studioName, description: content.hero.subtitle[locale] };
}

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
  const shownOnHome = new Set<string>([content.hero.image, content.about.image]);
  for (const categoryFr of categories) {
    const first = services.find((service) => service.categoryFr === categoryFr);
    if (first?.imageUrl) shownOnHome.add(first.imageUrl);
  }
  const brandImages = content.brands.images.filter((src) => (shownOnHome.has(src) ? false : (shownOnHome.add(src), true)));
  const homeGallery = gallery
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
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] md:py-16">
        <div className="min-w-0">
          <p className="rise eyebrow">{content.hero.eyebrow[locale]}</p>
          <h1 className="rise rise-delay mt-4 font-serif text-4xl font-medium leading-[0.95] sm:text-5xl xl:text-7xl">
            {content.hero.title[locale]}
          </h1>
          <p className="rise rise-delay-2 mt-6 max-w-md text-base font-light leading-relaxed text-mute">
            {content.hero.subtitle[locale]}
          </p>
          <div className="hero-cta mt-10 flex flex-wrap gap-3">
            {reservationsOn ? (
            <>
            <Link href={`/${locale}/booking`} className="btn">
              {content.copy.home.book[locale]}
            </Link>
            <Link href={`/${locale}/services`} className="btn btn-ghost">
              {content.copy.home.discover[locale]}
            </Link>
            </>
            ) : (
            <>
            <Link href={`/${locale}/services`} className="btn">
              {reservationsPausedCopy.services[locale]}
            </Link>
            <Link href={`/${locale}/contact`} className="btn btn-ghost">
              {reservationsPausedCopy.contact[locale]}
            </Link>
            </>
            )}
          </div>
        </div>
        <SmartImage
          src={content.hero.image}
          alt={content.hero.imageAlt[locale]}
          priority
          sizes="(min-width: 768px) 46vw, 100vw"
        />
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-28">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="eyebrow">{content.copy.home.servicesEyebrow[locale]}</p>
            <h2 className="mt-3 font-serif text-4xl md:text-6xl">{content.copy.home.servicesTitle[locale]}</h2>
          </div>
          <Link href={`/${locale}/services`} className="inline-flex min-h-11 items-center text-[11px] uppercase tracking-[0.16em] underline">
            {content.copy.home.allServices[locale]}
          </Link>
        </div>
        <div className="mt-16 space-y-20">
          {categories.map((categoryFr) => {
            const list = services.filter((service) => service.categoryFr === categoryFr);
            const first = list[0];
            const note = content.categoryBlocks.find((block) => block.matchFr === categoryFr);
            return (
              <article key={categoryFr} className="grid min-w-0 items-start gap-8 lg:grid-cols-[minmax(0,280px)_minmax(0,1fr)]">
                {first.imageUrl ? (
                  <SmartImage src={first.imageUrl} alt={l3(locale, first.nameFr, first.nameNl, first.nameEn)} sizes="280px" />
                ) : (
                  <span />
                )}
                <div>
                  {note?.kicker?.[locale] ? <p className="eyebrow">{note.kicker[locale]}</p> : null}
                  <h3 className="mt-2 font-serif text-2xl leading-tight sm:text-3xl md:text-4xl">{l3(locale, first.categoryFr, first.categoryNl, first.categoryEn)}</h3>
                  {note?.intro?.[locale] ? <p className="mt-4 max-w-xl text-sm leading-relaxed text-mute">{note.intro[locale]}</p> : null}
                  <ol className="mt-6 divide-y divide-line border-y border-line">
                    {list.map((service, index) => (
                      <li key={service.id}>
                        <ServiceRowLink enabled={reservationsOn} href={`/${locale}/booking?service=${service.id}`} className="grid min-h-11 grid-cols-[3.25rem_minmax(0,1fr)] items-baseline gap-x-3 gap-y-1 py-4">
                          <span className="text-[11px] tracking-[0.14em] text-mute">{padIndex(index)} —</span>
                          <span className="font-serif text-xl leading-tight sm:text-2xl">{l3(locale, service.nameFr, service.nameNl, service.nameEn)}</span>
                          <span className="col-start-2 text-[11px] uppercase tracking-[0.14em] text-mute">{content.copy.servicesPage.consult[locale]}</span>
                        </ServiceRowLink>
                      </li>
                    ))}
                  </ol>
                  {note?.note?.[locale] ? <p className="mt-4 text-sm text-mute">{note.note[locale]}</p> : null}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="bg-cream/40 backdrop-blur-[1px]">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 md:py-28">
          <SmartImage src={content.about.image} alt={content.about.imageAlt[locale]} sizes="(min-width: 768px) 46vw, 100vw" className="aspect-[3/2] object-cover object-[center_20%]" />
          <div>
            <p className="eyebrow">{content.about.eyebrow[locale]}</p>
            <h2 className="mt-3 font-serif text-4xl leading-[1] md:text-5xl xl:text-6xl">{content.about.title[locale]}</h2>
            <div className="mt-6 space-y-4 text-base leading-relaxed text-ink-soft">
              {content.about.body[locale].split(/\n\n+/).map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </div>
            <Link href={`/${locale}/about`} className="btn-ghost btn mt-8">
              {content.copy.nav.about[locale]}
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-28">
        <p className="eyebrow">{content.brands.eyebrow[locale]}</p>
        <h2 className="mt-3 max-w-3xl font-serif text-4xl leading-[1] md:text-5xl xl:text-6xl">{content.brands.title[locale]}</h2>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-mute">{content.brands.text[locale]}</p>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {brandImages.map((src) => (
            <SmartImage key={src} src={src} alt={content.brands.title[locale]} sizes="(min-width: 768px) 46vw, 100vw" />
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
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="font-serif text-4xl md:text-5xl">{content.copy.home.gallery[locale]}</h2>
            <Link href={`/${locale}/gallery`} className="inline-flex min-h-11 items-center text-[11px] uppercase tracking-[0.16em] underline">
              {content.copy.home.seeGallery[locale]}
            </Link>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {homeGallery.map((image) => (
              <SmartImage key={image.id} src={image.url} alt={l3(locale, image.altFr, image.altNl, image.altEn)} sizes="(min-width: 768px) 30vw, 100vw" />
            ))}
          </div>
        </section>
      ) : null}

      <section className="bg-deep/70 backdrop-blur-[1px]">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-8 px-4 py-16 sm:px-6 md:flex-row md:items-end md:justify-between md:py-24">
          <div className="min-w-0">
            <h2 className="font-serif text-4xl leading-[0.95] sm:text-5xl md:text-6xl">{content.copy.home.ctaTitle[locale]}</h2>
            <p className="mt-4 max-w-md text-mute">{content.copy.home.ctaText[locale]}</p>
          </div>
          {reservationsOn ? (
          <Link href={`/${locale}/booking`} className="btn">
            {content.copy.home.book[locale]}
          </Link>
          ) : (
          <Link href={`/${locale}/contact`} className="btn">
            {reservationsPausedCopy.contact[locale]}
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
