import { prisma } from "./prisma";

const MARKER_KEY = "aboutTitleVersion";
const VERSION = "le-studio-title-2026-12-24";

/** Sets about.title to "Le Studio" (FR/NL/EN) once. Only the title field changes. */
export async function syncAboutTitle() {
  const marker = await prisma.siteContent.findUnique({ where: { key: MARKER_KEY } });
  if (marker?.value === JSON.stringify(VERSION)) return { applied: false };
  const row = await prisma.siteContent.findUnique({ where: { key: "about" } });
  if (row) {
    const about = JSON.parse(row.value) as Record<string, unknown>;
    about.title = { fr: "Le Studio", nl: "Le Studio", en: "Le Studio" };
    await prisma.siteContent.update({ where: { key: "about" }, data: { value: JSON.stringify(about) } });
  }
  await prisma.siteContent.upsert({
    where: { key: MARKER_KEY },
    update: { value: JSON.stringify(VERSION) },
    create: { key: MARKER_KEY, value: JSON.stringify(VERSION) },
  });
  return { applied: true, hadRow: !!row };
}
