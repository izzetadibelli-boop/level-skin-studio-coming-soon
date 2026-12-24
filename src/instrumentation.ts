export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NEXT_PHASE === "phase-production-build") return;
  if (process.env.npm_lifecycle_event === "build") return;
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
  const { startReminderLoop } = await import("./lib/reminders");
  startReminderLoop();
}
