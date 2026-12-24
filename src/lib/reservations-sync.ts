import { defaults } from "./defaults";
import { prisma } from "./prisma";

const MARKER_KEY = "reservationsEnabledVersion";
const VERSION = "open-2026-12-24";

/**
 * Turns online reservations ON once per VERSION in the database settings row,
 * while preserving every other setting and letting later Admin Panel toggles stick.
 */
export async function syncReservationsOpen() {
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
  settings.reservationsEnabled = true;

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
