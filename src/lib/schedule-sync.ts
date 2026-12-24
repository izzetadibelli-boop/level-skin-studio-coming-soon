import { defaults } from "./defaults";
import { prisma } from "./prisma";

const MARKER_KEY = "scheduleSyncVersion";
const VERSION = "hourly-10-19-2026-12-24";
const OPEN_MIN = 600; // 10:00
const CLOSE_MIN = 1140; // 19:00
const STEP_MIN = 60; // 1 hour

/**
 * Sets booking slot intervals to 60 minutes (1 hour) and sets all currently open
 * working days (studio opening hours + active practitioners' existing open-day hours)
 * to 10:00–19:00 once per VERSION. Closed days stay as configured in the Admin Panel.
 */
export async function syncHourlySchedule() {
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
  settings.slotStepMin = STEP_MIN;

  await prisma.siteContent.upsert({
    where: { key: "settings" },
    update: { value: JSON.stringify(settings) },
    create: { key: "settings", value: JSON.stringify(settings) },
  });

  const opening = await prisma.openingHour.findMany({ orderBy: { weekday: "asc" } });
  const openWeekdays = new Set<number>();
  for (const h of opening) {
    if (!h.closed) {
      openWeekdays.add(h.weekday);
      await prisma.openingHour.update({
        where: { weekday: h.weekday },
        data: { startMin: OPEN_MIN, endMin: CLOSE_MIN },
      });
    }
  }

  const activePractitioners = await prisma.practitioner.findMany({
    where: { active: true },
    select: { id: true, hours: true },
  });
  for (const p of activePractitioners) {
    for (const h of p.hours) {
      if (openWeekdays.has(h.weekday)) {
        await prisma.practitionerHour.update({
          where: { id: h.id },
          data: { startMin: OPEN_MIN, endMin: CLOSE_MIN },
        });
      }
    }
  }

  await prisma.siteContent.upsert({
    where: { key: MARKER_KEY },
    update: { value: JSON.stringify(VERSION) },
    create: { key: MARKER_KEY, value: JSON.stringify(VERSION) },
  });

  console.log("syncHourlySchedule applied:", {
    slotStepMin: STEP_MIN,
    openWeekdays: [...openWeekdays],
    openingBefore: opening.map((h) => ({ weekday: h.weekday, closed: h.closed, startMin: h.startMin, endMin: h.endMin })),
  });
  return { applied: true, slotStepMin: STEP_MIN, openWeekdays: [...openWeekdays] };
}
