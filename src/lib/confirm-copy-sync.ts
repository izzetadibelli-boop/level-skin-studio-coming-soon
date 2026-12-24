import { prisma } from "./prisma";

const MARKER_KEY = "confirmCancelCopyVersion";
const VERSION = "custom-confirm-cancel-2026-12-24";

/**
 * Clears any persisted SiteContent overrides for confirmation/cancellation
 * messages once per VERSION so the new verbatim FR/NL/EN copy takes effect.
 */
export async function syncConfirmCancelCopy() {
  const marker = await prisma.siteContent.findUnique({ where: { key: MARKER_KEY } });
  if (marker?.value === JSON.stringify(VERSION)) return { applied: false };

  const copyRow = await prisma.siteContent.findUnique({ where: { key: "copy" } });
  if (copyRow) {
    try {
      const parsed = JSON.parse(copyRow.value) as Record<string, unknown>;
      let changed = false;
      const confirm = parsed?.confirm as Record<string, unknown> | undefined;
      if (confirm && typeof confirm === "object") {
        for (const k of ["title", "text", "cancelled"]) {
          if (k in confirm) {
            delete confirm[k];
            changed = true;
          }
        }
      }
      const manage = parsed?.manage as Record<string, unknown> | undefined;
      if (manage && typeof manage === "object" && "doneCancel" in manage) {
        delete manage.doneCancel;
        changed = true;
      }
      if (changed) {
        await prisma.siteContent.update({
          where: { key: "copy" },
          data: { value: JSON.stringify(parsed) },
        });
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
