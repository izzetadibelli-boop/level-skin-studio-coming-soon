import { prisma } from "./prisma";

const MARKER_KEY = "heroWelcomeVersion";
const VERSION = "hero-bienvenue-2026-12-24";

type Loc = "fr" | "nl" | "en";
const LOCALES: Loc[] = ["fr", "nl", "en"];

/** Previous default Home hero copy (replaced on 24 Dec 2026 at the owner's request). */
const OLD_TITLE: Record<Loc, string> = {
  fr: "La peau, dans sa lumière juste.",
  nl: "De huid, in haar juiste licht.",
  en: "Skin, in its truest light.",
};
const OLD_SUBTITLE: Record<Loc, string> = {
  fr: "Un atelier de soins visage, pensé comme une parenthèse précise et calme. Sur rendez-vous, au cœur de Bruxelles.",
  nl: "Een atelier voor gezichtszorg, bedacht als een stille en precieze pauze. Op afspraak, in het hart van Brussel.",
  en: "A facial studio, conceived as a precise and quiet pause. By appointment, in the heart of Brussels.",
};

/** New Home hero copy requested by the owner (FR verbatim, NL/EN translated). */
export const newHeroTitle: Record<Loc, string> = {
  fr: "Bienvenue chez Level Skin Studio.",
  nl: "Welkom bij Level Skin Studio.",
  en: "Welcome to Level Skin Studio.",
};
export const newHeroSubtitle: Record<Loc, string> = {
  fr: "Un lieu imaginé avec passion, où l'on prend soin de votre peau avec attention et douceur.",
  nl: "Een plek bedacht met passie, waar we met aandacht en zachtheid voor uw huid zorgen.",
  en: "A space created with passion, where your skin is cared for with attention and gentleness.",
};

/**
 * Replaces the Home hero title/subtitle once per VERSION. Only a locale value that is still the
 * previous default (or empty) is replaced, so any custom admin edit is kept. Eyebrow, image,
 * alt text and every other content key stay untouched; later admin edits are preserved because
 * the marker prevents re-runs.
 */
export async function syncHeroWelcome() {
  const marker = await prisma.siteContent.findUnique({ where: { key: MARKER_KEY } });
  if (marker?.value === JSON.stringify(VERSION)) return { applied: false };
  const row = await prisma.siteContent.findUnique({ where: { key: "hero" } });
  const changed: string[] = [];
  if (row) {
    const hero = JSON.parse(row.value) as Record<string, unknown>;
    for (const [field, oldVals, newVals] of [
      ["title", OLD_TITLE, newHeroTitle],
      ["subtitle", OLD_SUBTITLE, newHeroSubtitle],
    ] as const) {
      const cur = hero[field];
      if (cur === undefined || cur === null) {
        hero[field] = { ...newVals };
        changed.push(field + ".*");
        continue;
      }
      if (typeof cur !== "object") continue;
      const obj = cur as Record<string, unknown>;
      for (const l of LOCALES) {
        const v = obj[l];
        if (v === undefined || (typeof v === "string" && (v.trim() === "" || v.trim() === oldVals[l]))) {
          obj[l] = newVals[l];
          changed.push(field + "." + l);
        }
      }
    }
    if (changed.length) {
      await prisma.siteContent.update({ where: { key: "hero" }, data: { value: JSON.stringify(hero) } });
    }
  }
  await prisma.siteContent.upsert({
    where: { key: MARKER_KEY },
    update: { value: JSON.stringify(VERSION) },
    create: { key: MARKER_KEY, value: JSON.stringify(VERSION) },
  });
  return { applied: true, hadRow: !!row, changed };
}
