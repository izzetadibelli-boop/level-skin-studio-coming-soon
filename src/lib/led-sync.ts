import { prisma } from "./prisma";

const MARKER_KEY = "ledTherapyVersion";
const VERSION = "led-therapy-2026-12-24";

const LED = {
  slug: "therapie-led",
  categoryFr: "04. Thérapie LED",
  categoryNl: "04. LED-therapie",
  categoryEn: "04. LED therapy",
  nameFr: "Thérapie LED",
  nameNl: "LED-therapie",
  nameEn: "LED therapy",
  descriptionFr:
    "Une séance de photobiomodulation par lumière LED ciblant les besoins de votre peau : apaisement, éclat, uniformité du teint ou soutien du renouvellement cutané. Soin doux, non invasif et adapté à votre sensibilité.",
  descriptionNl:
    "Een sessie fotobiomodulatie met LED-licht, afgestemd op de noden van uw huid: kalmering, uitstraling, een egalere teint of ondersteuning van de huidvernieuwing. Zachte, niet-invasieve behandeling aangepast aan uw gevoeligheid.",
  descriptionEn:
    "A gentle, non-invasive LED photobiomodulation session tailored to your skin’s needs: soothing, radiance, even tone or supporting skin renewal, adapted to your sensitivity.",
  pointsFr: "",
  pointsNl: "",
  pointsEn: "",
  priceCents: 6000,
  durationMin: 30, // internal booking default only; never displayed publicly
  imageUrl: "",
  featured: false,
  sortOrder: 9,
  active: true,
};


/**
 * Adds the "04. Thérapie LED" service (60 €) and renumbers "Analyse & consultation cutanée" to 05,
 * once per VERSION. Only these rows are touched; later admin edits are preserved.
 */
export async function syncLedTherapy() {
  const marker = await prisma.siteContent.findUnique({ where: { key: MARKER_KEY } });
  if (marker?.value === JSON.stringify(VERSION)) return { applied: false };

  const existing = await prisma.service.findUnique({ where: { slug: LED.slug } });
  const led = existing
    ? await prisma.service.update({ where: { slug: LED.slug }, data: { ...LED, priceCents: existing.priceCents || LED.priceCents } })
    : await prisma.service.create({ data: LED });

  const people = await prisma.practitioner.findMany({ where: { active: true }, select: { id: true } });
  if (people.length) {
    await prisma.practitionerService.createMany({
      data: people.map((person) => ({ practitionerId: person.id, serviceId: led.id })),
      skipDuplicates: true,
    });
  }

  // Renumber the analysis category only while it still carries the official "04." prefix.
  const analysis = await prisma.service.findUnique({ where: { slug: "diagnostic-peau-personnalise" } });
  if (analysis) {
    await prisma.service.update({
      where: { slug: "diagnostic-peau-personnalise" },
      data: {
        categoryFr: analysis.categoryFr.replace(/^04\./, "05."),
        categoryNl: analysis.categoryNl.replace(/^04\./, "05."),
        categoryEn: analysis.categoryEn.replace(/^04\./, "05."),
        sortOrder: 10,
      },
    });
  }

  // Keep the category note block keyed to the analysis category in sync with its new number.
  const block = await prisma.siteContent.findUnique({ where: { key: "categoryBlocks" } });
  if (block) {
    try {
      const blocks = JSON.parse(block.value) as { matchFr?: string }[];
      let changed = false;
      for (const b of blocks) {
        if (b.matchFr === "04. Analyse & consultation cutanée") {
          b.matchFr = "05. Analyse & consultation cutanée";
          changed = true;
        }
      }
      if (changed) await prisma.siteContent.update({ where: { key: "categoryBlocks" }, data: { value: JSON.stringify(blocks) } });
    } catch {
      /* leave as is */
    }
  }

  await prisma.siteContent.upsert({
    where: { key: MARKER_KEY },
    update: { value: JSON.stringify(VERSION) },
    create: { key: MARKER_KEY, value: JSON.stringify(VERSION) },
  });
  return { applied: true, created: !existing };
}
