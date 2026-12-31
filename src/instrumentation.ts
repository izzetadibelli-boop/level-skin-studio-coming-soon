export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NEXT_PHASE === "phase-production-build") return;
  if (process.env.npm_lifecycle_event === "build") return;
  try {
    const { prisma } = await import("./lib/prisma");
    await prisma.$executeRawUnsafe('CREATE TABLE IF NOT EXISTS "BlockedSlot" ("id" TEXT NOT NULL, "date" TEXT NOT NULL, "startMin" INTEGER NOT NULL, "endMin" INTEGER NOT NULL, "note" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "BlockedSlot_pkey" PRIMARY KEY ("id"))');
    await prisma.$executeRawUnsafe('CREATE INDEX IF NOT EXISTS "BlockedSlot_date_idx" ON "BlockedSlot"("date")');
  } catch (err) {
    console.error("ensure BlockedSlot table failed:", err);
  }
  const { applyPreviewAccounts } = await import("./lib/preview-accounts");
  await applyPreviewAccounts();
  try {
    const { syncReservationsOpen } = await import("./lib/reservations-sync");
    await syncReservationsOpen();
  } catch (err) {
    console.error("syncReservationsOpen failed:", err);
  }
  try {
    const { syncBusraPractitioner } = await import("./lib/practitioner-sync");
    await syncBusraPractitioner();
  } catch (err) {
    console.error("syncBusraPractitioner failed:", err);
  }
  try {
    const { syncLedDuration } = await import("./lib/duration-sync");
    await syncLedDuration();
  } catch (err) {
    console.error("syncLedDuration failed:", err);
  }
  try {
    const { syncCancellationHours } = await import("./lib/cancellation-policy-sync");
    await syncCancellationHours();
  } catch (err) {
    console.error("syncCancellationHours failed:", err);
  }
  try {
    const { syncHorizonAndConfirmCopy } = await import("./lib/horizon-and-copy-sync");
    await syncHorizonAndConfirmCopy();
  } catch (err) {
    console.error("syncHorizonAndConfirmCopy failed:", err);
  }
  try {
    const { syncConfirmCancelCopy } = await import("./lib/confirm-copy-sync");
    await syncConfirmCancelCopy();
  } catch (err) {
    console.error("syncConfirmCancelCopy failed:", err);
  }
  try {
    const { syncHourlySchedule } = await import("./lib/schedule-sync");
    await syncHourlySchedule();
  } catch (err) {
    console.error("syncHourlySchedule failed:", err);
  }
  try {
    const { syncServiceDurations } = await import("./lib/service-durations-sync");
    await syncServiceDurations();
  } catch (err) {
    console.error("syncServiceDurations failed:", err);
  }
  try {
    const { syncBusraOnlyFullWeek } = await import("./lib/admin-sync-fix");
    await syncBusraOnlyFullWeek();
  } catch (err) {
    console.error("syncBusraOnlyFullWeek failed:", err);
  }
  const { startReminderLoop } = await import("./lib/reminders");
  startReminderLoop();
}
