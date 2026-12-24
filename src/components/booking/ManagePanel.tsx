"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SlotPicker } from "@/components/booking/SlotPicker";
import { usePhrase } from "@/components/public/CopyProvider";
import { errorText, type Locale } from "@/lib/i18n";

export function ManagePanel({
  locale,
  today,
  serviceId,
  practitionerId,
  appointmentId,
  token,
  canModify,
  policy,
  status,
}: {
  locale: Locale;
  today: string;
  serviceId: string;
  practitionerId: string | null;
  appointmentId?: string;
  token?: string;
  canModify: boolean;
  policy: string;
  status: string;
}) {
  const router = useRouter();
  const { copy, t } = usePhrase(locale);
  const [mode, setMode] = useState<"idle" | "cancel" | "move">("idle");
  const [slot, setSlot] = useState<{ date: string; startMin: number } | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function send(action: "cancel" | "reschedule") {
    setPending(true);
    setError("");
    const res = await fetch("/api/appointments/manage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action,
        id: appointmentId,
        token,
        date: slot?.date,
        startMin: slot?.startMin,
      }),
    });
    const data = (await res.json()) as { error?: string };
    setPending(false);
    if (!res.ok) {
      setError(errorText(locale, data.error ?? "GENERIC", copy.errors));
      return;
    }
    setMessage(action === "cancel" ? t(copy.manage.doneCancel) : t(copy.manage.doneMove));
    setMode("idle");
    router.refresh();
  }

  if (status !== "CONFIRMED") return null;

  return (
    <section className="mt-10 border-t border-line pt-8">
      <p className="text-sm text-mute">{canModify ? policy : t(copy.manage.locked)}</p>
      {message ? <p className="mt-4 max-w-xl whitespace-pre-line text-sm text-mute">{message}</p> : null}
      {error ? <p className="mt-4 text-sm">{error}</p> : null}
      {canModify && mode === "idle" ? (
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className="btn" onClick={() => setMode("move")}>
            {t(copy.manage.reschedule)}
          </button>
          <button type="button" className="btn-ghost btn" onClick={() => setMode("cancel")}>
            {t(copy.manage.cancel)}
          </button>
        </div>
      ) : null}
      {mode === "cancel" ? (
        <div className="mt-6 flex gap-3">
          <button type="button" className="btn" disabled={pending} onClick={() => void send("cancel")}>
            {t(copy.manage.confirmCancel)}
          </button>
          <button type="button" className="btn-ghost btn" onClick={() => setMode("idle")}>
            {t(copy.manage.keep)}
          </button>
        </div>
      ) : null}
      {mode === "move" ? (
        <div className="mt-6 max-w-xl">
          <SlotPicker
            serviceId={serviceId}
            practitionerId={practitionerId ?? "any"}
            locale={locale}
            today={today}
            ignoreId={appointmentId}
            value={slot}
            onChange={setSlot}
          />
          <div className="mt-6 flex gap-3">
            <button type="button" className="btn" disabled={!slot || pending} onClick={() => void send("reschedule")}>
              {t(copy.manage.saveMove)}
            </button>
            <button type="button" className="btn-ghost btn" onClick={() => setMode("idle")}>
              {t(copy.booking.back)}
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
