import { defaults } from "./defaults";
import { prisma } from "./prisma";

const MARKER_KEY = "horizonCopyVersion";
const VERSION = "horizon-365-spam-2026-12-24";

/**
 * Opens the booking calendar to a full year (365 days) and cleans out the
 * outdated confirmation email fallback sentence if persisted in SiteContent.
 */
export async function syncHorizonAndConfirmCopy() {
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
  settings.horizonDays = 365;

  await prisma.siteContent.upsert({
    where: { key: "settings" },
    update: { value: JSON.stringify(settings) },
    create: { key: "settings", value: JSON.stringify(settings) },
  });

  const copyRow = await prisma.siteContent.findUnique({ where: { key: "copy" } });
  if (copyRow) {
    try {
      const parsed = JSON.parse(copyRow.value) as Record<string, unknown>;
      const confirm = parsed?.confirm as Record<string, unknown> | undefined;
      if (confirm && typeof confirm === "object") {
        const text = confirm.text as Record<string, string> | undefined;
        if (text && typeof text === "object") {
          const stale =
            (text.fr ?? "").includes("Sans clé") ||
            (text.nl ?? "").includes("verzendsleutel") ||
            (text.en ?? "").includes("email key");
          if (stale) {
            delete confirm.text;
            await prisma.siteContent.update({
              where: { key: "copy" },
              data: { value: JSON.stringify(parsed) },
            });
          }
        }
      }
    } catch {
      // Leave untouched if JSON cannot be parsed.
    }
  }

  await prisma.siteContent.upsert({
    where: { key: MARKER_KEY },
    update: { value: JSON.stringify(VERSION) },
    create: { key: MARKER_KEY, value: JSON.stringify(VERSION) },
  });
  return { applied: true };
}
