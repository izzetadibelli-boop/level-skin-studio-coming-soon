"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { postAdmin } from "./client";

type Msg = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
  email: string;
  message: string;
  locale: string;
  read: boolean;
  createdAt: string;
};

export function MessagesManager({ initial }: { initial: Msg[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);

  async function toggleRead(item: Msg) {
    setBusy(item.id);
    try {
      await postAdmin({ action: "markMessageRead", id: item.id, read: !item.read });
      setItems((prev) => prev.map((m) => (m.id === item.id ? { ...m, read: !item.read } : m)));
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  async function remove(id: string) {
    setBusy(id);
    try {
      await postAdmin({ action: "deleteMessage", id });
      setItems((prev) => prev.filter((m) => m.id !== id));
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  if (items.length === 0) {
    return <p className="mt-8 border border-line bg-cream p-6 text-sm text-mute">Aucun message reçu pour le moment.</p>;
  }

  return (
    <div className="mt-8 space-y-4">
      {items.map((m) => (
        <article key={m.id} className={"border p-5 " + (m.read ? "border-line bg-cream/70" : "border-ink bg-cream")}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="font-serif text-2xl">
                {m.firstName} {m.lastName}
                {!m.read ? <span className="ml-3 align-middle text-[10px] font-sans uppercase tracking-[0.18em] bg-ink text-paper px-2 py-0.5">Nouveau</span> : null}
              </h2>
              <p className="mt-1 text-xs text-mute">
                {new Date(m.createdAt).toLocaleString("fr-BE")} · {m.locale.toUpperCase()}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={"mailto:" + m.email} className="btn px-3 py-1">Répondre</a>
              <button type="button" disabled={busy === m.id} className="btn-ghost btn px-3 py-1" onClick={() => void toggleRead(m)}>
                {m.read ? "Marquer non lu" : "Marquer lu"}
              </button>
              <button type="button" disabled={busy === m.id} className="btn-ghost btn px-3 py-1" onClick={() => void remove(m.id)}>
                Supprimer
              </button>
            </div>
          </div>
          <div className="mt-4 grid gap-2 border-y border-line py-3 text-sm sm:grid-cols-3">
            <p><span className="eyebrow mr-2">E-mail</span><a className="underline" href={"mailto:" + m.email}>{m.email}</a></p>
            <p><span className="eyebrow mr-2">Téléphone</span><a className="underline" href={"tel:" + m.phone}>{m.phone}</a></p>
            <p><span className="eyebrow mr-2">Adresse</span>{m.address || "—"}</p>
          </div>
          <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-ink">{m.message}</p>
        </article>
      ))}
    </div>
  );
}
