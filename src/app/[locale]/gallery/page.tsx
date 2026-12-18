import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SmartImage } from "@/components/StudioImage";
import { getContent } from "@/lib/content";
import { isLocale, l3 } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const content = await getContent();
  return { title: content.copy.meta.gallery[locale] };
}

export default async function GalleryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [images, content] = await Promise.all([
    prisma.galleryImage.findMany({ orderBy: { sortOrder: "asc" } }),
    getContent(),
  ]);
  const seen = new Set<string>();
  const uniqueImages = images.filter((image) => (seen.has(image.url) ? false : (seen.add(image.url), true)));
  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-12 sm:px-6 md:pt-20">
      <p className="eyebrow">{content.copy.nav.gallery[locale]}</p>
      <h1 className="mt-3 font-serif text-4xl sm:text-5xl xl:text-7xl">{content.copy.home.gallery[locale]}</h1>
      <p className="mt-6 max-w-xl text-mute">{content.copy.galleryPage.lede[locale]}</p>
      {uniqueImages.length === 0 ? <p className="mt-12">{content.copy.galleryPage.empty[locale]}</p> : null}
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {uniqueImages.map((image) => (
          <SmartImage key={image.id} src={image.url} alt={l3(locale, image.altFr, image.altNl, image.altEn)} sizes="(min-width: 768px) 46vw, 100vw" />
        ))}
      </div>
    </div>
  );
}
