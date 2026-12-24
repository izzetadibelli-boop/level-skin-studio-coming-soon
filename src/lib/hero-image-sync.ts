import { prisma } from "./prisma";

const MARKER_KEY = "heroImageVersion";
const VERSION = "hero-studio-mist-2026-12-24";

type Loc = "fr" | "nl" | "en";
const LOCALES: Loc[] = ["fr", "nl", "en"];

const OLD_IMAGE = "/media/meso/melan-tran3x.jpg";
const OLD_ALT: Record<Loc, string> = {
  fr: "melan tran3x gel cream et concentrate mesoestetic",
  nl: "melan tran3x gel cream en concentrate mesoestetic",
  en: "melan tran3x gel cream and concentrate mesoestetic",
};

export const NEW_HERO_IMAGE = "/media/hero-studio-mist.jpg";
export const NEW_HERO_ALT: Record<Loc, string> = {
  fr: "Cabine de soin Level Skin Studio sous la lampe LED et la vapeur douce",
  nl: "Behandelruimte Level Skin Studio met LED-lamp en zachte stoom",
  en: "Level Skin Studio treatment room with LED lamp and soft steam",
};

/**
 * Swaps the Home hero photo for the owner's studio/mist photo once per VERSION. The image is only
 * replaced while it still points to the previous default product photo, and each alt text only while
 * it is still the previous default, so custom admin choices are kept. Hero copy and every other
 * content key stay untouched; later admin edits are preserved because the marker prevents re-runs.
 */
export async function syncHeroImage() {
  const marker = await prisma.siteContent.findUnique({ where: { key: MARKER_KEY } });
  if (marker?.value === JSON.stringify(VERSION)) return { applied: false };
  const row = await prisma.siteContent.findUnique({ where: { key: "hero" } });
  const changed: string[] = [];
  if (row) {
    const hero = JSON.parse(row.value) as Record<string, unknown>;
    if (!hero.image || hero.image === OLD_IMAGE) {
      hero.image = NEW_HERO_IMAGE;
      changed.push("image");
      const alt = hero.imageAlt;
      if (alt === undefined || alt === null) {
        hero.imageAlt = { ...NEW_HERO_ALT };
        changed.push("imageAlt.*");
      } else if (typeof alt === "object") {
        const obj = alt as Record<string, unknown>;
        for (const l of LOCALES) {
          const v = obj[l];
          if (v === undefined || (typeof v === "string" && (v.trim() === "" || v.trim() === OLD_ALT[l]))) {
            obj[l] = NEW_HERO_ALT[l];
            changed.push("imageAlt." + l);
          }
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
