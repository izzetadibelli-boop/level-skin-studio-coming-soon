import { prisma } from "./prisma";
import { getContent, saveBundle } from "./content";
import {
  OFFICIAL_CATALOG_VERSION,
  officialCategoryBlocks,
  officialServices,
  officialServicesCopy,
} from "./official-catalog";

const MARKER_KEY = "catalogVersion";

/**
 * Applies the official treatment menu (4 categories, 9 services, intro and closing notes)
 * once per OFFICIAL_CATALOG_VERSION. Older services are deactivated (not deleted, so past
 * appointments stay intact). After it has run, edits made in the admin panel are kept.
 */
export async function syncOfficialCatalog() {
  const marker = await prisma.siteContent.findUnique({ where: { key: MARKER_KEY } });
  if (marker?.value === JSON.stringify(OFFICIAL_CATALOG_VERSION)) {
    return { applied: false };
  }

  const people = await prisma.practitioner.findMany({ where: { active: true }, select: { id: true } });
  const slugs = officialServices.map((item) => item.slug);
  await prisma.service.updateMany({
    where: { slug: { notIn: slugs } },
    data: { active: false, featured: false },
  });
  for (const item of officialServices) {
    const existing = await prisma.service.findUnique({ where: { slug: item.slug } });
    // Keep any price/duration the studio may already have set for this slug; new rows get no price (0).
    const saved = existing
      ? await prisma.service.update({
          where: { id: existing.id },
          data: { ...item, priceCents: existing.priceCents, durationMin: existing.durationMin, active: true },
        })
      : await prisma.service.create({ data: { ...item, active: true } });
    if (!existing && people.length) {
      await prisma.practitionerService.createMany({
        data: people.map((person) => ({ practitionerId: person.id, serviceId: saved.id })),
        skipDuplicates: true,
      });
    }
  }

  const content = await getContent();
  await saveBundle({
    ...content,
    categoryBlocks: officialCategoryBlocks.map((block) => ({ ...block })),
    copy: {
      ...content.copy,
      servicesPage: {
        ...content.copy.servicesPage,
        brand: officialServicesCopy.brand,
        tagline: officialServicesCopy.tagline,
        lede: officialServicesCopy.lede,
        closing1: officialServicesCopy.closing1,
        closing2: officialServicesCopy.closing2,
      },
    },
  });

  await prisma.siteContent.upsert({
    where: { key: MARKER_KEY },
    update: { value: JSON.stringify(OFFICIAL_CATALOG_VERSION) },
    create: { key: MARKER_KEY, value: JSON.stringify(OFFICIAL_CATALOG_VERSION) },
  });

  const active = await prisma.service.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
    select: { categoryFr: true, nameFr: true, priceCents: true },
  });
  return { applied: true, active };
}
