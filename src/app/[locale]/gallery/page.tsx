import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/content";
import { isLocale, l3 } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { GalleryShowcase, type GalleryItem } from "@/components/public/GalleryShowcase";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const content = await getContent();
  return { title: content.copy.meta.gallery[locale] };
}

/** Intrinsic sizes of the bundled photos, so every frame keeps its natural aspect ratio. */
const DIMS: Record<string, [number, number]> = {
  "/media/meso/blemiderm.jpg": [1448, 1086],
  "/media/meso/cleansing-range.jpg": [1402, 1122],
  "/media/meso/exopeptide.jpg": [1448, 1086],
  "/media/meso/ha-densimatrix.jpg": [1448, 1086],
  "/media/meso/melan-130.jpg": [1080, 1080],
  "/media/meso/melan-tran3x.jpg": [1448, 1086],
  "/media/meso/purifying-mousse.jpg": [1080, 1920],
  "/media/meso/skin-balance.jpg": [1448, 1086],
  "/media/meso/sun-mist.jpg": [1080, 1350],
  "/media/meso/sun-pouch.jpg": [1402, 1122],
  "/media/le-studio.jpg": [1800, 1200],
  "/media/le-studio-portrait.jpg": [1067, 1600],
  "/media/salon-rituel-vapeur.jpg": [1800, 1200],
  "/media/salon-skinpassport.jpg": [1800, 1200],
  "/media/salon-lampe-led-vapeur.jpg": [1200, 1800],
  "/media/salon-mesoestetic-niche.jpg": [1200, 1800],
  "/media/salon-skinretin.jpg": [1200, 1800],
  "/media/studio/portrait.jpg": [900, 1600],
  "/media/studio-bg.jpg": [1600, 1066],
  "/media/hero.jpg": [1800, 1200],
  "/media/about.jpg": [1600, 1067],
};

const LABELS = {
  fr: { all: "Tout", studio: "Le Studio", meso: "Mesoestetic®", soins: "Soins", filter: "Filtrer la galerie", open: "Agrandir la photo", close: "Fermer", prev: "Photo précédente", next: "Photo suivante" },
  nl: { all: "Alles", studio: "Le Studio", meso: "Mesoestetic®", soins: "Behandelingen", filter: "Galerij filteren", open: "Foto vergroten", close: "Sluiten", prev: "Vorige foto", next: "Volgende foto" },
  en: { all: "All", studio: "Le Studio", meso: "Mesoestetic®", soins: "Treatments", filter: "Filter the gallery", open: "Enlarge photo", close: "Close", prev: "Previous photo", next: "Next photo" },
} as const;

export default async function GalleryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [images, content] = await Promise.all([
    prisma.galleryImage.findMany({ orderBy: { sortOrder: "asc" } }),
    getContent(),
  ]);
  const labels = LABELS[locale];
  // Owner request: the gallery shows only salon / interior / equipment / product photos,
  // never photos of Büşra. The portrait rows stay in the DB (admin-managed) but are not displayed.
  const EXCLUDED = new Set([
    "/media/studio/portrait.jpg",
    "/media/le-studio-portrait.jpg",
    "/media/le-studio.jpg",
    "/media/salon-rituel-vapeur.jpg",
    "/media/busra-portrait.jpg",
    "/media/meso/melan-130.jpg",
    "/media/meso/sun-mist.jpg",
  ]);
  const seen = new Set<string>();
  const items: GalleryItem[] = [];
  for (const image of images) {
    const url = image.url;
    if (EXCLUDED.has(url) || seen.has(url)) continue;
    seen.add(url);
    const isStudio = url.startsWith("/media/salon-") || url.startsWith("/media/studio/") || url === "/media/studio-bg.jpg";
    const isMeso = url.includes("/media/meso/");
    const group = isStudio ? "studio" : isMeso ? "meso" : "soins";
    const [w, h] = DIMS[url] ?? [1200, 1200];
    items.push({
      id: image.id,
      src: url,
      alt: l3(locale, image.altFr, image.altNl, image.altEn),
      caption: l3(locale, image.altFr, image.altNl, image.altEn),
      w,
      h,
      group,
      groupLabel: group === "studio" ? labels.studio : group === "meso" ? labels.meso : labels.soins,
    });
  }
  // Salon photograph first, then the product photographs.
  const rank = (item: GalleryItem) => (item.src.startsWith("/media/salon-") ? 0 : item.group === "studio" ? 1 : 2);
  items.sort((a, b) => rank(a) - rank(b));

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-12 sm:px-6 md:pt-20">
      <p className="rise eyebrow eyebrow-dash">{content.copy.nav.gallery[locale]}</p>
      <h1 className="rise rise-delay mt-5 font-serif text-4xl sm:text-5xl xl:text-7xl">{content.copy.home.gallery[locale]}</h1>
      <span className="lux-rule mt-7" aria-hidden="true" />
      <p className="rise rise-delay-2 mt-6 max-w-xl text-mute">{content.copy.galleryPage.lede[locale]}</p>
      {items.length === 0 ? <p className="mt-12">{content.copy.galleryPage.empty[locale]}</p> : null}
      <GalleryShowcase
        items={items}
        labels={{ all: labels.all, filter: labels.filter, open: labels.open, close: labels.close, prev: labels.prev, next: labels.next }}
      />
    </div>
  );
}
