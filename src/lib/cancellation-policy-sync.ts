import { defaults } from "./defaults";
import { prisma } from "./prisma";

const MARKER_KEY = "cancellationHoursVersion";
const VERSION = "cancel-12h-2026-12-24";

/**
 * Sets cancellationHours to 12 once per VERSION in the database settings row,
 * preserving every other setting and letting later Admin Panel edits stick.
 */
export async function syncCancellationHours() {
  const marker = await prisma.siteContent.findUnique({ where: { key: MARKER_KEY } });
  if (marker?.value === JSON.stringify(VERSION)) return { applied: false };

  const row = await prisma.siteContent.findUnique({ where: { key: "settings" } });
  let settings: Record<string, unknown> = { ...defaults.settings };
  if (row) {
    try {
      const parsed = JSON.parse(row.value) as unknown;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        settings = { ...defaults.settings, ...(parsed as Record<string, unknown>) };
      }
    } catch {
      settings = { ...defaults.settings };
    }
  }
  settings.cancellationHours = 12;

  await prisma.siteContent.upsert({
    where: { key: "settings" },
    update: { value: JSON.stringify(settings) },
    create: { key: "settings", value: JSON.stringify(settings) },
  });
  await prisma.siteContent.upsert({
    where: { key: MARKER_KEY },
    update: { value: JSON.stringify(VERSION) },
    create: { key: MARKER_KEY, value: JSON.stringify(VERSION) },
  });
  return { applied: true };
}
