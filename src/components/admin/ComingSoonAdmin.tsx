"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImageSlot } from "@/components/admin/ImageSlot";
import { postAdmin } from "@/components/admin/client";
import type { SiteBundle } from "@/lib/defaults";

const langs = ["fr", "nl", "en"] as const;

export function ComingSoonAdmin({
  initial,
  gallery,
}: {
  initial: SiteBundle;
  gallery: { url: string; alt: string }[];
}) {
  const router = useRouter();
  const [data, setData] = useState(initial);
  const [lang, setLang] = useState<(typeof langs)[number]>("fr");
  const [note, setNote] = useState("");
  const soon = data.comingSoon;

  function setSoon(patch: Partial<SiteBundle["comingSoon"]>) {
    setData({ ...data, comingSoon: { ...data.comingSoon, ...patch } });
  }

  async function save() {
    setNote("");
    try {
      await postAdmin({ action: "saveContent", content: data });
      setNote(data.comingSoon.enabled ? "Enregistré. Le site public affiche la page Bientôt." : "Enregistré. Le site complet est de nouveau visible.");
      router.refresh();
    } catch (error) {
      setNote(error instanceof Error ? error.message : "Erreur");
    }
  }

  return (
    <section className="mt-8 max-w-3xl space-y-4 border border-line bg-cream p-5">
      <h2 className="font-serif text-3xl">Page Bientôt</h2>
      <p className="text-sm text-mute">Quand elle est active, les visiteurs voient uniquement cette page. L’administration reste ouverte.</p>
      <label className="flex min-h-11 items-center gap-3 text-sm">
        <input type="checkbox" checked={soon.enabled} onChange={(event) => setSoon({ enabled: event.target.checked })} />
        Afficher la page Bientôt
      </label>
      <div className="flex flex-wrap gap-2">
        {langs.map((item) => (
          <button key={item} type="button" className={`btn px-3 ${lang === item ? "" : "btn-ghost"}`} onClick={() => setLang(item)}>
            {item.toUpperCase()}
          </button>
        ))}
      </div>
      <label className="block">
        <span className="label">Surtitre</span>
        <input className="field" value={soon.eyebrow[lang]} onChange={(event) => setSoon({ eyebrow: { ...soon.eyebrow, [lang]: event.target.value } })} />
      </label>
      <label className="block">
        <span className="label">Titre</span>
        <input className="field" value={soon.title[lang]} onChange={(event) => setSoon({ title: { ...soon.title, [lang]: event.target.value } })} />
      </label>
      <label className="block">
        <span className="label">Texte</span>
        <textarea className="field min-h-28" value={soon.text[lang]} onChange={(event) => setSoon({ text: { ...soon.text, [lang]: event.target.value } })} />
      </label>
      <label className="block">
        <span className="label">Ville</span>
        <input className="field" value={soon.place[lang]} onChange={(event) => setSoon({ place: { ...soon.place, [lang]: event.target.value } })} />
      </label>
      <label className="block">
        <span className="label">E-mail</span>
        <input className="field" value={soon.email} onChange={(event) => setSoon({ email: event.target.value })} />
      </label>
      <label className="block">
        <span className="label">Description de la photo</span>
        <input className="field" value={soon.imageAlt[lang]} onChange={(event) => setSoon({ imageAlt: { ...soon.imageAlt, [lang]: event.target.value } })} />
      </label>
      <ImageSlot label="Portrait" value={soon.image} gallery={gallery} onChange={(url) => setSoon({ image: url })} />
      <button type="button" className="btn" onClick={() => void save()}>
        Enregistrer
      </button>
      {note ? <p className="border border-line bg-paper px-4 py-3 text-sm">{note}</p> : null}
    </section>
  );
}
