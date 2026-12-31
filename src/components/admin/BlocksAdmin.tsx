"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { minutesToTime, postAdmin } from "@/components/admin/client";
import { isFullDay } from "@/lib/blocked-slots";

export type AdminBlock = {
  id: string;
  date: string;
  startMin: number;
  endMin: number;
  note: string | null;
  legacy?: boolean;
  conflicts?: number;
};

function labelDate(date: string) {
  return new Intl.DateTimeFormat("fr-BE", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  }).format(new Date(date + "T12:00:00Z"));
}

async function request(url: string, init: RequestInit) {
  const res = await fetch(url, { ...init, cache: "no-store" });
  const data = (await res.json().catch(() => ({}))) as { error?: string; ids?: string[]; conflicts?: number };
  if (!res.ok) throw new Error(data.error || "Une erreur est survenue. Réessayez.");
  return data;
}

function plural(n: number, one: string, many: string) {
  return n === 1 ? one : many;
}

export function BlocksAdmin({ initial, today }: { initial: AdminBlock[]; today: string }) {
  const router = useRouter();
  const feedback = useRef<HTMLDivElement>(null);  const [date, setDate] = useState(today);
  const [endDate, setEndDate] = useState("");
  const [allDay, setAllDay] = useState(true);
  const [startMin, setStartMin] = useState(600);
  const [endMin, setEndMin] = useState(660);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [removed, setRemoved] = useState<string[]>([]);

  useEffect(() => {
    if (error || message) feedback.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [error, message]);

  const key = (b: AdminBlock) => (b.legacy ? "legacy-" : "block-") + b.id;
  const visible = initial.filter((b) => !removed.includes(key(b)));
  const upcoming = visible.filter((b) => b.date >= today);
  const past = visible.filter((b) => b.date < today).reverse();

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setMessage("");
    try {
      if (!date) throw new Error("Choisissez une date.");
      if (endDate && endDate < date) throw new Error("La date de fin doit être identique ou postérieure à la date de début.");
      if (!allDay && endMin <= startMin) throw new Error("L'heure de fin doit être après l'heure de début.");
      setBusy(true);
      const data = await request("/api/admin/blocks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date, endDate: endDate || undefined, allDay, startMin, endMin, note }),
      });
      const n = data.ids?.length ?? 0;
      let text = n === 1 ? "Fermeture enregistrée." : n + " fermetures enregistrées (une par jour).";
      if (data.conflicts) {
        text += " " + data.conflicts + " " + plural(data.conflicts, "rendez-vous confirmé existe", "rendez-vous confirmés existent") + " sur cette période. Ils sont maintenus.";
        if (data.conflicts === 1) text = text.replace("Ils sont maintenus.", "Il est maintenu.");
      }
      setMessage(text);
      setNote("");
      setRemoved([]);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Enregistrement impossible. Réessayez.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(b: AdminBlock) {
    if (busy) return;
    setError("");
    setMessage("");
    try {
      if (!window.confirm("Supprimer cette fermeture et rouvrir les réservations pour cette période ?")) return;
      setBusy(true);
      if (b.legacy) await postAdmin({ action: "deleteClosedDay", id: b.id });
      else await request("/api/admin/blocks?id=" + encodeURIComponent(b.id), { method: "DELETE" });
      setRemoved((prev) => [...prev, key(b)]);
      setMessage("Fermeture supprimée.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Suppression impossible. Réessayez.");
    } finally {
      setBusy(false);
    }
  }

  function list(items: AdminBlock[]) {
    return (
      <ul className="divide-y divide-line border border-line bg-cream">
        {items.map((b) => (
          <li key={key(b)} className="flex flex-wrap items-start justify-between gap-3 p-4">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium first-letter:uppercase">{labelDate(b.date)}</p>
              <p className="mt-1 text-sm text-mute">
                {isFullDay(b) ? "Toute la journée" : minutesToTime(b.startMin) + " – " + minutesToTime(b.endMin)}
              </p>
              {b.note ? <p className="mt-1 break-words text-sm [overflow-wrap:anywhere]">{b.note}</p> : null}
            </div>
            <button type="button" className="btn btn-ghost min-h-11 shrink-0" disabled={busy} onClick={() => void remove(b)}>
              Supprimer
            </button>
              {b.conflicts ? (
                <p className="w-full border border-amber-300 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900">
                  Attention : {b.conflicts} {plural(b.conflicts, "rendez-vous confirmé", "rendez-vous confirmés")} sur cette période. Aucune annulation automatique.
                </p>
              ) : null}
          </li>
        ))}
      </ul>
    );
  }

  const dateClass = "field block min-w-0 appearance-none";
  return (
    <div className="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      {error || message ? (
        <div ref={feedback} role={error ? "alert" : "status"} className={"scroll-mt-4 border p-3 text-sm lg:col-span-2 " + (error ? "border-red-300 bg-red-50 text-red-800" : "border-line bg-cream")}>
          {error || message}
        </div>
      ) : null}
      <form onSubmit={save} className="min-w-0 space-y-5 border border-line bg-cream p-4 sm:p-6">
        <h2 className="font-serif text-2xl">Nouvelle fermeture</h2>
        <fieldset disabled={busy} className="min-w-0 space-y-5">
          <div className="grid min-w-0 gap-4 sm:grid-cols-2">
            <label className="block min-w-0 text-sm">
              <span className="mb-2 block">Date</span>
              <input className={dateClass} type="date" required min={today} value={date} onChange={(e) => setDate(e.target.value)} />
            </label>
            <label className="block min-w-0 text-sm">
              <span className="mb-2 block">Jusqu&apos;au (facultatif)</span>
              <input className={dateClass} type="date" min={date || today} value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </label>
          </div>
          <p className="-mt-2 text-xs leading-relaxed text-mute">Pour un congé, indiquez le dernier jour dans « Jusqu&apos;au ». La même fermeture sera appliquée à chaque jour, dates incluses.</p>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Type de fermeture">
            <button type="button" aria-pressed={allDay} onClick={() => setAllDay(true)}
              className={"min-h-12 border px-2 py-2 text-sm " + (allDay ? "border-ink bg-ink text-paper" : "border-line bg-paper text-ink")}>
              Toute la journée
            </button>
            <button type="button" aria-pressed={!allDay} onClick={() => setAllDay(false)}
              className={"min-h-12 border px-2 py-2 text-sm " + (!allDay ? "border-ink bg-ink text-paper" : "border-line bg-paper text-ink")}>
              Certaines heures
            </button>
          </div>
          {!allDay ? (
            <div className="grid grid-cols-2 gap-3">
              <label className="block min-w-0 text-sm">
                <span className="mb-2 block">De</span>
                <select className="field" value={startMin} onChange={(e) => {
                  const value = Number(e.target.value);
                  setStartMin(value);
                  if (endMin <= value) setEndMin(value + 60);
                }}>
                  {Array.from({ length: 24 }, (_, h) => <option key={h} value={h * 60}>{minutesToTime(h * 60)}</option>)}
                </select>
              </label>
              <label className="block min-w-0 text-sm">
                <span className="mb-2 block">À</span>
                <select className="field" value={endMin} onChange={(e) => setEndMin(Number(e.target.value))}>
                  {Array.from({ length: 24 }, (_, i) => i + 1).filter((h) => h * 60 > startMin).map((h) =>
                    <option key={h} value={h * 60}>{minutesToTime(h * 60)}</option>)}
                </select>
              </label>
            </div>
          ) : null}
          <label className="block text-sm">
            <span className="mb-2 block">Motif (interne)</span>
            <input className="field" type="text" maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Facultatif, invisible pour les clients" />
          </label>
          <button type="submit" className="btn min-h-12 w-full disabled:opacity-50">
            {busy ? "Enregistrement…" : "Fermer cette période"}
          </button>
        </fieldset>
      </form>

      <div className="min-w-0 space-y-4">
        <h2 className="font-serif text-2xl">Fermetures à venir</h2>
        {upcoming.length ? list(upcoming) : <p className="border border-line p-4 text-sm text-mute">Aucune fermeture prévue.</p>}
        {past.length ? (
          <details className="border-t border-line pt-3">
            <summary className="cursor-pointer py-2 text-sm text-mute">Fermetures passées ({past.length})</summary>
            <div className="mt-3">{list(past)}</div>
          </details>
        ) : null}
      </div>
    </div>
  );
}
