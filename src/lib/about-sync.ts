import { prisma } from "./prisma";

const MARKER_KEY = "aboutTextVersion";
const VERSION = "le-studio-opening-2026-12-24";

/** New "Le Studio" text approved by the owner (FR verbatim, NL/EN translated). */
export const officialAboutBody = {
  fr: "En plein cœur de Bruxelles, juste en face de la Place de la Monnaie, Level Skin Studio arrive bientôt !\n\nUn nouvel endroit où prendre soin de votre peau, découvrir des soins adaptés à vos besoins et profiter d’un vrai moment pour vous.\n\nOn a hâte de vous accueillir !\n\nTake your skin to the next level.",
  nl: "In het hart van Brussel, recht tegenover het Muntplein, opent Level Skin Studio binnenkort!\n\nEen nieuwe plek om voor uw huid te zorgen, behandelingen te ontdekken die bij uw behoeften passen en te genieten van een echt moment voor uzelf.\n\nWe kijken ernaar uit u te verwelkomen!\n\nTake your skin to the next level.",
  en: "In the heart of Brussels, right across from Place de la Monnaie, Level Skin Studio is coming soon!\n\nA new place to care for your skin, discover treatments tailored to your needs and enjoy a true moment for yourself.\n\nWe look forward to welcoming you!\n\nTake your skin to the next level.",
};

/**
 * Updates only about.body, once per VERSION. Everything else in the about bundle
 * (title, image, alt text) and all other content keys stay untouched, and later
 * admin edits to the text are preserved because the marker prevents re-runs.
 */
export async function syncAboutText() {
  const marker = await prisma.siteContent.findUnique({ where: { key: MARKER_KEY } });
  if (marker?.value === JSON.stringify(VERSION)) return { applied: false };
  const row = await prisma.siteContent.findUnique({ where: { key: "about" } });
  if (row) {
    const about = JSON.parse(row.value) as Record<string, unknown>;
    about.body = { ...officialAboutBody };
    // Swap the Le Studio photo only if it is still one of the previous studio portraits.
    if (!about.image || about.image === "/media/le-studio.jpg" || about.image === "/media/studio/portrait.jpg") {
      about.image = "/media/le-studio-portrait.jpg";
    }
    await prisma.siteContent.update({ where: { key: "about" }, data: { value: JSON.stringify(about) } });
  }
  await prisma.siteContent.upsert({
    where: { key: MARKER_KEY },
    update: { value: JSON.stringify(VERSION) },
    create: { key: MARKER_KEY, value: JSON.stringify(VERSION) },
  });
  return { applied: true, hadRow: !!row };
}
