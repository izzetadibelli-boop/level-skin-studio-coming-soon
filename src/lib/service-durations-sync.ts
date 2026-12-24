import { prisma } from "./prisma";

const MARKER_KEY = "serviceDurationsSyncVersion";
const VERSION = "durations-60-led40-sig90-2026-12-24";

/**
 * Sets official booking durations once per VERSION:
 * - Soin Signature Level (slug: "soin-signature-level") -> 90 min (1h30)
 * - Thérapie LED (slug: "therapie-led") -> 40 min
 * - All other treatments -> 60 min (1h)
 * Future Admin Panel edits are preserved because the marker prevents re-runs.
 */
export async function syncServiceDurations() {
  const marker = await prisma.siteContent.findUnique({ where: { key: MARKER_KEY } });
  if (marker?.value === JSON.stringify(VERSION)) return { applied: false };

  const all = await prisma.service.findMany({
    select: { id: true, slug: true, nameFr: true, durationMin: true, active: true },
  });

  const changes: { slug: string; nameFr: string; from: number; to: number }[] = [];
  for (const svc of all) {
    const slug = svc.slug.toLowerCase();
    const name = svc.nameFr.toLowerCase();
    let target = 60;
    if (slug === "therapie-led" || (name.includes("led") && name.includes("thérapie")) || (name.includes("led") && name.includes("therapie"))) {
      target = 40;
    } else if (slug === "soin-signature-level" || (name.includes("signature") && name.includes("level"))) {
      target = 90;
    }
    if (svc.durationMin !== target) {
      await prisma.service.update({
        where: { id: svc.id },
        data: { durationMin: target },
      });
      changes.push({ slug: svc.slug, nameFr: svc.nameFr, from: svc.durationMin, to: target });
    }
  }

  await prisma.siteContent.upsert({
    where: { key: MARKER_KEY },
    update: { value: JSON.stringify(VERSION) },
    create: { key: MARKER_KEY, value: JSON.stringify(VERSION) },
  });

  console.log("syncServiceDurations applied:", { total: all.length, changes });
  return { applied: true, total: all.length, changes };
}
