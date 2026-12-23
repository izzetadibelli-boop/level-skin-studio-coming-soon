import { prisma } from "./prisma";

const MARKER_KEY = "aboutTextVersion";
const VERSION = "le-studio-final-2026-12-24";

/** New "Le Studio" text approved by the owner (FR verbatim, NL/EN translated). */
export const officialAboutBody = {
  fr: "En plein cœur de Bruxelles, face à la Place de la Monnaie, Level Skin Studio vous accueille au premier étage, dans un espace privé et intimiste, à l’abri de l’agitation urbaine.\n\nUn véritable cocon dédié à votre peau, où expertise, soins personnalisés et bien-être se rencontrent pour vous offrir un moment rien qu’à vous.\n\nTake your skin to the next level.",
  nl: "In het hart van Brussel, tegenover het Muntplein, ontvangt Level Skin Studio u op de eerste verdieping, in een private en intieme ruimte, beschut tegen de drukte van de stad.\n\nEen echte cocon gewijd aan uw huid, waar expertise, persoonlijke verzorging en welzijn samenkomen om u een moment helemaal voor uzelf te bieden.\n\nTake your skin to the next level.",
  en: "In the heart of Brussels, facing Place de la Monnaie, Level Skin Studio welcomes you on the first floor, in a private and intimate space, away from the bustle of the city.\n\nA true cocoon dedicated to your skin, where expertise, personalised treatments and well-being come together to offer you a moment that is entirely yours.\n\nTake your skin to the next level.",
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
