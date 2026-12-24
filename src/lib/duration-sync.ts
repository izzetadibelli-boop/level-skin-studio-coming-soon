import { prisma } from "./prisma";

const MARKER_KEY = "ledDurationVersion";
const VERSION = "led-40min-2026-12-24";

/**
 * Updates Thérapie LED duration to 40 minutes once per VERSION.
 * Future Admin Panel edits are preserved because the marker prevents re-runs.
 */
export async function syncLedDuration() {
  const marker = await prisma.siteContent.findUnique({ where: { key: MARKER_KEY } });
  if (marker?.value === JSON.stringify(VERSION)) return { applied: false };

  const updated = await prisma.service.updateMany({
    where: { slug: "therapie-led" },
    data: { durationMin: 40 },
  });

  await prisma.siteContent.upsert({
    where: { key: MARKER_KEY },
    update: { value: JSON.stringify(VERSION) },
    create: { key: MARKER_KEY, value: JSON.stringify(VERSION) },
  });
  return { applied: true, count: updated.count };
}
