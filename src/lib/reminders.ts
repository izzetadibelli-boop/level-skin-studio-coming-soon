import { getSettings } from "./content";
import { notifyAppointment } from "./notify";
import { prisma } from "./prisma";
import { addDays, brusselsDateTimeToUtc, brusselsToday } from "./time";

export async function runReminders() {
  const settings = await getSettings();
  const today = brusselsToday();
  const until = addDays(today, Math.ceil(settings.reminderHours / 24) + 1);
  const appointments = await prisma.appointment.findMany({
    where: {
      status: "CONFIRMED",
      reminderSentAt: null,
      date: { gte: today, lte: until },
    },
    include: { service: true, practitioner: true },
  });
  let sent = 0;
  const now = Date.now();
  for (const appointment of appointments) {
    const start = brusselsDateTimeToUtc(appointment.date, appointment.startMin).getTime();
    const delta = start - now;
    if (delta <= 0 || delta > settings.reminderHours * 3600 * 1000) continue;
    const claimed = await prisma.appointment.updateMany({
      where: { id: appointment.id, reminderSentAt: null, status: "CONFIRMED" },
      data: { reminderSentAt: new Date() },
    });
    if (claimed.count === 0) continue;
    try {
      await notifyAppointment(appointment, "reminder", "once");
      sent += 1;
    } catch (error) {
      console.error("reminder", error);
      await prisma.appointment.update({ where: { id: appointment.id }, data: { reminderSentAt: null } });
    }
  }
  return { sent };
}

export function startReminderLoop() {
  const g = globalThis as unknown as { __lssReminders?: boolean };
  if (g.__lssReminders) return;
  g.__lssReminders = true;
  const tick = () => {
    runReminders().catch((error) => console.error("reminder loop", error));
  };
  setTimeout(tick, 20_000);
  setInterval(tick, 10 * 60 * 1000);
}
