"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { minutesToTime, postAdmin, timeToMinutes, uploadImage } from "@/components/admin/client";
import { ImageSlot } from "@/components/admin/ImageSlot";
import type { SiteBundle } from "@/lib/defaults";

const days = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];

function Note({ text }: { text: string }) {
  return text ? <p className="text-sm">{text}</p> : null;
}

export function ServicesAdmin({
  services,
  practitioners,
  gallery,
}: {
  gallery: { url: string; alt: string }[];
  services: {
    id: string;
    slug: string;
    nameFr: string;
    nameNl: string;
    nameEn: string;
    descriptionFr: string;
    descriptionNl: string;
    descriptionEn: string;
    pointsFr: string;
    pointsNl: string;
    pointsEn: string;
    categoryFr: string;
    categoryNl: string;
    categoryEn: string;
    priceCents: number;
    durationMin: number;
    imageUrl: string;
    active: boolean;
    featured: boolean;
    sortOrder: number;
    practitionerIds: string[];
  }[];
  practitioners: { id: string; name: string }[];
}) {
  const router = useRouter();
  const blank = {
    id: "",
    slug: "",
    nameFr: "",
    nameNl: "",
    nameEn: "",
    descriptionFr: "",
    descriptionNl: "",
    descriptionEn: "",
    pointsFr: "",
    pointsNl: "",
    pointsEn: "",
    categoryFr: "SOINS VISAGE",
    categoryNl: "Gezicht",
    categoryEn: "Face",
    price: "0",
    durationMin: 60,
    imageUrl: "",
    active: true,
    featured: false,
    sortOrder: services.length + 1,
    practitionerIds: [] as string[],
  };
  const [form, setForm] = useState(blank);
  const [note, setNote] = useState("");

  function edit(id: string) {
    const row = services.find((item) => item.id === id);
    if (!row) return setForm(blank);
    setForm({ ...row, price: (row.priceCents / 100).toString() });
  }

  async function save() {
    setNote("");
    try {
      await postAdmin({ action: "saveService", ...form, price: Number(form.price) });
      setNote("Enregistré.");
      router.refresh();
    } catch (error) {
      setNote(error instanceof Error ? error.message : "Erreur");
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1fr]">
      <div>
        <button type="button" className="btn" onClick={() => setForm(blank)}>
          Nouveau soin
        </button>
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {services.map((service) => (
            <li key={service.id} className="flex items-center justify-between gap-3 py-3">
              <button type="button" className="text-left" onClick={() => edit(service.id)}>
                <span className="block font-serif text-2xl">{service.nameFr}</span>
                <span className="text-sm text-mute">
                  {service.priceCents > 0 ? `${(service.priceCents / 100).toFixed(0)} € · ${service.durationMin} min` : "Sur consultation"} {!service.active ? "· inactif" : ""}
                </span>
              </button>
              <button
                type="button"
                className="text-[11px] uppercase tracking-[0.14em] text-mute"
                onClick={async () => {
                  await postAdmin({ action: "deleteService", id: service.id });
                  router.refresh();
                }}
              >
                Retirer
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="space-y-3">
        {(
          [
            ["nameFr", "Nom (français)"],
            ["nameNl", "Nom (néerlandais)"],
            ["nameEn", "Nom (anglais)"],
            ["categoryFr", "Catégorie (français) — doit correspondre au bloc de la page Soins"],
            ["categoryNl", "Catégorie (néerlandais)"],
            ["categoryEn", "Catégorie (anglais)"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="block">
            <span className="label">{label}</span>
            <input className="field" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
          </label>
        ))}
        {(
          [
            ["descriptionFr", "Texte du soin (français)"],
            ["descriptionNl", "Texte du soin (néerlandais)"],
            ["descriptionEn", "Texte du soin (anglais)"],
            ["pointsFr", "Liste à puces (français) — une ligne par puce"],
            ["pointsNl", "Liste à puces (néerlandais)"],
            ["pointsEn", "Liste à puces (anglais)"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="block">
            <span className="label">{label}</span>
            <textarea className="field min-h-24" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
          </label>
        ))}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="label">Prix €</span>
            <input className="field" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            <span className="mt-1 block text-xs text-mute">0 = « Sur consultation »</span>
          </label>
          <label className="block">
            <span className="label">Durée (min)</span>
            <input className="field" type="number" value={form.durationMin} onChange={(e) => setForm({ ...form, durationMin: Number(e.target.value) })} />
          </label>
          <label className="block">
            <span className="label">Ordre</span>
            <input className="field" type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} />
          </label>
        </div>
        <ImageSlot label="Photo du soin" value={form.imageUrl} gallery={gallery} onChange={(url) => setForm({ ...form, imageUrl: url })} />
        <label className="flex gap-2 text-sm">
          <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Afficher sur le site
        </label>
        <label className="flex gap-2 text-sm">
          <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Mettre en avant
        </label>
        <div className="space-y-1">
          {practitioners.map((person) => (
            <label key={person.id} className="flex gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.practitionerIds.includes(person.id)}
                onChange={(e) =>
                  setForm({
                    ...form,
                    practitionerIds: e.target.checked
                      ? [...form.practitionerIds, person.id]
                      : form.practitionerIds.filter((id) => id !== person.id),
                  })
                }
              />
              {person.name}
            </label>
          ))}
        </div>
        <button type="button" className="btn" onClick={() => void save()}>
          Enregistrer le soin
        </button>
        {note === "Enregistré." ? <p className="border border-line bg-cream px-4 py-3 text-sm">Enregistré. Le soin est à jour sur le site.</p> : <Note text={note} />}
      </div>
    </div>
  );
}

type HourForm = { weekday: number; closed: boolean; start: string; end: string };

export function StaffAdmin({
  people,
  services,
  gallery,
}: {
  gallery: { url: string; alt: string }[];
  people: {
    id: string;
    name: string;
    titleFr: string;
    titleNl: string;
    titleEn: string;
    bioFr: string;
    bioNl: string;
    bioEn: string;
    imageUrl: string;
    active: boolean;
    sortOrder: number;
    serviceIds: string[];
    hours: { weekday: number; startMin: number; endMin: number }[];
  }[];
  services: { id: string; name: string }[];
}) {
  const router = useRouter();
  function blankHours(): HourForm[] {
    return days.map((_, weekday) => ({
      weekday,
      closed: weekday === 0 || weekday === 1,
      start: "10:00",
      end: "19:00",
    }));
  }
  const blank = {
    id: "",
    name: "",
    titleFr: "",
    titleNl: "",
    titleEn: "",
    bioFr: "",
    bioNl: "",
    bioEn: "",
    imageUrl: "",
    active: true,
    sortOrder: people.length + 1,
    serviceIds: [] as string[],
    hours: blankHours(),
  };
  const [form, setForm] = useState(blank);
  const [note, setNote] = useState("");

  function edit(id: string) {
    const row = people.find((item) => item.id === id);
    if (!row) return setForm(blank);
    const hours = blankHours().map((hour) => {
      const found = row.hours.find((item) => item.weekday === hour.weekday);
      return found ? { weekday: hour.weekday, closed: false, start: minutesToTime(found.startMin), end: minutesToTime(found.endMin) } : { ...hour, closed: true };
    });
    setForm({ ...row, hours });
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
      <div>
        <button type="button" className="btn" onClick={() => setForm(blank)}>
          Nouvelle praticienne
        </button>
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {people.map((person) => (
            <li key={person.id} className="flex items-center justify-between py-3">
              <button type="button" className="text-left" onClick={() => edit(person.id)}>
                <span className="font-serif text-2xl">{person.name}</span>
                <span className="block text-sm text-mute">{person.active ? "Active" : "Inactive"}</span>
              </button>
              <button
                type="button"
                className="text-[11px] uppercase tracking-[0.14em] text-mute"
                onClick={async () => {
                  await postAdmin({ action: "deletePractitioner", id: person.id });
                  router.refresh();
                }}
              >
                Retirer
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="space-y-3">
        <label className="block">
          <span className="label">Nom</span>
          <input className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </label>
        {(["titleFr", "titleNl", "titleEn"] as const).map((key) => (
          <label key={key} className="block">
            <span className="label">{key}</span>
            <input className="field" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
          </label>
        ))}
        {(["bioFr", "bioNl", "bioEn"] as const).map((key) => (
          <label key={key} className="block">
            <span className="label">{key}</span>
            <textarea className="field min-h-20" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
          </label>
        ))}
        <ImageSlot label="Photo" value={form.imageUrl} gallery={gallery} onChange={(url) => setForm({ ...form, imageUrl: url })} />
        <div>
          {services.map((service) => (
            <label key={service.id} className="mr-4 inline-flex gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.serviceIds.includes(service.id)}
                onChange={(e) =>
                  setForm({
                    ...form,
                    serviceIds: e.target.checked ? [...form.serviceIds, service.id] : form.serviceIds.filter((id) => id !== service.id),
                  })
                }
              />
              {service.name}
            </label>
          ))}
        </div>
        <div className="space-y-2">
          {form.hours.map((hour, index) => (
            <div key={hour.weekday} className="flex flex-wrap items-center gap-2 border-b border-line py-3 text-sm">
              <span>{days[hour.weekday]}</span>
              <label className="flex gap-1">
                <input
                  type="checkbox"
                  checked={hour.closed}
                  onChange={(e) => {
                    const hours = [...form.hours];
                    hours[index] = { ...hour, closed: e.target.checked };
                    setForm({ ...form, hours });
                  }}
                />
                Fermé
              </label>
              <input
                className="field w-full sm:w-36 sm:flex-none"
                type="time"
                value={hour.start}
                onChange={(e) => {
                  const hours = [...form.hours];
                  hours[index] = { ...hour, start: e.target.value };
                  setForm({ ...form, hours });
                }}
              />
              <input
                className="field w-full sm:w-36 sm:flex-none"
                type="time"
                value={hour.end}
                onChange={(e) => {
                  const hours = [...form.hours];
                  hours[index] = { ...hour, end: e.target.value };
                  setForm({ ...form, hours });
                }}
              />
            </div>
          ))}
        </div>
        <button
          type="button"
          className="btn"
          onClick={async () => {
            try {
              await postAdmin({
                action: "savePractitioner",
                ...form,
                hours: form.hours.map((hour) => ({
                  weekday: hour.weekday,
                  closed: hour.closed,
                  startMin: timeToMinutes(hour.start),
                  endMin: timeToMinutes(hour.end),
                })),
              });
              setNote("Enregistré.");
              router.refresh();
            } catch (error) {
              setNote(error instanceof Error ? error.message : "Erreur");
            }
          }}
        >
          Enregistrer
        </button>
        <Note text={note} />
      </div>
    </div>
  );
}

export function HoursAdmin({
  opening,
  closed,
}: {
  opening: { weekday: number; closed: boolean; startMin: number; endMin: number }[];
  closed: { id: string; date: string; reason: string }[];
}) {
  const router = useRouter();
  const [rows, setRows] = useState(
    days.map((_, weekday) => {
      const row = opening.find((item) => item.weekday === weekday);
      return {
        weekday,
        closed: row?.closed ?? (weekday === 0 || weekday === 1),
        start: minutesToTime(row?.startMin ?? 600),
        end: minutesToTime(row?.endMin ?? 1140),
      };
    }),
  );
  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  return (
    <div className="grid gap-12 lg:grid-cols-2">
      <form
        className="space-y-3"
        onSubmit={async (event) => {
          event.preventDefault();
          setNote("");
          try {
            await postAdmin({
              action: "saveHours",
              rows: rows.map((row) => ({ ...row, startMin: timeToMinutes(row.start), endMin: timeToMinutes(row.end) })),
            });
            setNote("Horaires enregistrés.");
            router.refresh();
          } catch (error) {
            setNote(error instanceof Error ? error.message : "Erreur");
          }
        }}
      >
        {rows.map((row, index) => (
          <div key={row.weekday} className="flex flex-wrap items-center gap-2 border-b border-line py-3 text-sm">
            <span>{days[row.weekday]}</span>
            <label className="flex gap-1">
              <input
                type="checkbox"
                checked={row.closed}
                onChange={(e) => {
                  const next = [...rows];
                  next[index] = { ...row, closed: e.target.checked };
                  setRows(next);
                }}
              />
              Fermé
            </label>
            <input className="field w-full sm:w-36 sm:flex-none" type="time" value={row.start} onChange={(e) => {
              const next = [...rows];
              next[index] = { ...row, start: e.target.value };
              setRows(next);
            }} />
            <input className="field w-full sm:w-36 sm:flex-none" type="time" value={row.end} onChange={(e) => {
              const next = [...rows];
              next[index] = { ...row, end: e.target.value };
              setRows(next);
            }} />
          </div>
        ))}
        <button className="btn" type="submit">
          Enregistrer les horaires
        </button>
        <Note text={note} />
      </form>
      <div>
        <h2 className="font-serif text-3xl">Jours fermés</h2>
        <form
          className="mt-4 space-y-3"
          onSubmit={async (event) => {
            event.preventDefault();
            await postAdmin({ action: "addClosedDay", date, reason });
            setDate("");
            setReason("");
            router.refresh();
          }}
        >
          <input className="field" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
          <input className="field" placeholder="Motif" value={reason} onChange={(e) => setReason(e.target.value)} />
          <button className="btn" type="submit">
            Ajouter
          </button>
        </form>
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {closed.map((day) => (
            <li key={day.id} className="flex items-center justify-between py-3 text-sm">
              <span>
                {day.date} · {day.reason}
              </span>
              <button
                type="button"
                className="text-mute"
                onClick={async () => {
                  await postAdmin({ action: "deleteClosedDay", id: day.id });
                  router.refresh();
                }}
              >
                Retirer
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function GalleryAdmin({
  images,
}: {
  images: { id: string; url: string; altFr: string; altNl: string; altEn: string; sortOrder: number }[];
}) {
  const router = useRouter();
  const [form, setForm] = useState({ id: "", url: "", altFr: "", altNl: "", altEn: "", sortOrder: images.length + 1 });
  const [note, setNote] = useState("");
  return (
    <div>
      <form
        className="grid w-full min-w-0 max-w-xl grid-cols-[minmax(0,1fr)] gap-3"
        onSubmit={async (event) => {
          event.preventDefault();
          await postAdmin({ action: "saveGallery", ...form });
          setNote("Enregistré. La photo est dans la galerie.");
          setForm({ id: "", url: "", altFr: "", altNl: "", altEn: "", sortOrder: images.length + 2 });
          router.refresh();
        }}
      >
        {form.url ? <img src={form.url} alt="" className="max-h-56 w-full bg-cream object-contain" /> : null}
        <input className="field" placeholder="URL" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
        <input
          className="block w-full min-w-0 max-w-full text-sm"
          type="file"
          accept="image/*"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (file) setForm({ ...form, url: await uploadImage(file) });
          }}
        />
        <label className="block">
          <span className="label">Description de l’image (français)</span>
          <input className="field" value={form.altFr} onChange={(e) => setForm({ ...form, altFr: e.target.value })} />
        </label>
        <label className="block">
          <span className="label">Description (néerlandais)</span>
          <input className="field" value={form.altNl} onChange={(e) => setForm({ ...form, altNl: e.target.value })} />
        </label>
        <label className="block">
          <span className="label">Description (anglais)</span>
          <input className="field" value={form.altEn} onChange={(e) => setForm({ ...form, altEn: e.target.value })} />
        </label>
        <label className="block">
          <span className="label">Ordre</span>
          <input className="field" type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} />
        </label>
        <button className="btn" type="submit">
          {form.id ? "Mettre à jour" : "Ajouter"}
        </button>
        {note ? <p className="border border-line bg-cream px-4 py-3 text-sm">{note}</p> : null}
      </form>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((image) => (
          <figure key={image.id} className="border border-line bg-cream p-3">
            <img src={image.url} alt={image.altFr} className="h-auto max-h-[420px] w-full object-contain" />
            <figcaption className="mt-2 text-sm">{image.altFr}</figcaption>
            <div className="mt-2 flex gap-3 text-[11px] uppercase tracking-[0.14em]">
              <button type="button" onClick={() => setForm(image)}>
                Modifier
              </button>
              <button
                type="button"
                onClick={async () => {
                  await postAdmin({ action: "deleteGallery", id: image.id });
                  router.refresh();
                }}
              >
                Supprimer
              </button>
            </div>
          </figure>
        ))}
      </div>
    </div>
  );
}

export function ContentAdmin({ initial }: { initial: SiteBundle }) {
  const router = useRouter();
  const [data, setData] = useState(initial);
  const [note, setNote] = useState("");
  const setL = (section: "hero" | "about", key: "eyebrow" | "title" | "subtitle" | "body", locale: "fr" | "nl" | "en", value: string) => {
    setData({
      ...data,
      [section]: {
        ...data[section],
        [key]: { ...(data[section] as unknown as Record<string, { fr: string; nl: string; en: string }>)[key], [locale]: value },
      },
    });
  };
  return (
    <form
      className="space-y-8"
      onSubmit={async (event) => {
        event.preventDefault();
        try {
          await postAdmin({ action: "saveContent", content: data });
          setNote("Contenus enregistrés.");
          router.refresh();
        } catch (error) {
          setNote(error instanceof Error ? error.message : "Erreur");
        }
      }}
    >
      <label className="flex gap-2 text-sm">
        <input type="checkbox" checked={data.notice.enabled} onChange={(e) => setData({ ...data, notice: { ...data.notice, enabled: e.target.checked } })} />
        Afficher le bandeau « contenu d’exemple »
      </label>
      {(["fr", "nl", "en"] as const).map((locale) => (
        <label key={locale} className="block">
          <span className="label">Bandeau {locale}</span>
          <textarea className="field min-h-16" value={data.notice.text[locale]} onChange={(e) => setData({ ...data, notice: { ...data.notice, text: { ...data.notice.text, [locale]: e.target.value } } })} />
        </label>
      ))}
      <h2 className="font-serif text-3xl">Accueil</h2>
      {(["fr", "nl", "en"] as const).map((locale) => (
        <div key={locale} className="grid gap-3">
          <input className="field" value={data.hero.eyebrow[locale]} onChange={(e) => setL("hero", "eyebrow", locale, e.target.value)} />
          <input className="field" value={data.hero.title[locale]} onChange={(e) => setL("hero", "title", locale, e.target.value)} />
          <textarea className="field min-h-20" value={data.hero.subtitle[locale]} onChange={(e) => setL("hero", "subtitle", locale, e.target.value)} />
        </div>
      ))}
      <label className="block">
        <span className="label">Image héro</span>
        <input className="field" value={data.hero.image} onChange={(e) => setData({ ...data, hero: { ...data.hero, image: e.target.value } })} />
      </label>
      <h2 className="font-serif text-3xl">Le studio</h2>
      {(["fr", "nl", "en"] as const).map((locale) => (
        <div key={`about-${locale}`} className="grid gap-3">
          <input className="field" value={data.about.eyebrow[locale]} onChange={(e) => setL("about", "eyebrow", locale, e.target.value)} />
          <input className="field" value={data.about.title[locale]} onChange={(e) => setL("about", "title", locale, e.target.value)} />
          <textarea className="field min-h-32" value={data.about.body[locale]} onChange={(e) => setL("about", "body", locale, e.target.value)} />
        </div>
      ))}
      <label className="block">
        <span className="label">Image studio</span>
        <input className="field" value={data.about.image} onChange={(e) => setData({ ...data, about: { ...data.about, image: e.target.value } })} />
      </label>
      <h2 className="font-serif text-3xl">Contact</h2>
      <div className="grid gap-3 md:grid-cols-2">
        {(
          [
            ["address", "Adresse"],
            ["postalCity", "Code et ville"],
            ["country", "Pays"],
            ["phoneDisplay", "Téléphone affiché"],
            ["phoneTel", "Téléphone lien"],
            ["email", "E-mail"],
            ["whatsapp", "WhatsApp (chiffres)"],
            ["instagram", "Lien Instagram"],
            ["instagramHandle", "Compte Instagram"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="block">
            <span className="label">{label}</span>
            <input className="field" value={data.contact[key]} onChange={(e) => setData({ ...data, contact: { ...data.contact, [key]: e.target.value } })} />
          </label>
        ))}
      </div>
      <label className="block">
        <span className="label">Carte (URL d’intégration)</span>
        <input className="field" value={data.contact.mapEmbed} onChange={(e) => setData({ ...data, contact: { ...data.contact, mapEmbed: e.target.value } })} />
      </label>
      <h2 className="font-serif text-3xl">Avis</h2>
      {data.testimonials.map((item, index) => (
        <div key={index} className="space-y-2 border border-line p-4">
          <input className="field" value={item.name} onChange={(e) => {
            const testimonials = [...data.testimonials];
            testimonials[index] = { ...item, name: e.target.value };
            setData({ ...data, testimonials });
          }} />
          {(["fr", "nl", "en"] as const).map((locale) => (
            <textarea
              key={locale}
              className="field min-h-20"
              value={item.quote[locale]}
              onChange={(e) => {
                const testimonials = [...data.testimonials];
                testimonials[index] = { ...item, quote: { ...item.quote, [locale]: e.target.value } };
                setData({ ...data, testimonials });
              }}
            />
          ))}
        </div>
      ))}
      <h2 className="font-serif text-3xl">Réglages de réservation</h2>
      <div className="grid gap-3 md:grid-cols-2">
        <label className="block">
          <span className="label">Annulation (heures)</span>
          <input className="field" type="number" value={data.settings.cancellationHours} onChange={(e) => setData({ ...data, settings: { ...data.settings, cancellationHours: Number(e.target.value) } })} />
        </label>
        <label className="block">
          <span className="label">Rappel (heures avant)</span>
          <input className="field" type="number" value={data.settings.reminderHours} onChange={(e) => setData({ ...data, settings: { ...data.settings, reminderHours: Number(e.target.value) } })} />
        </label>
        <label className="block">
          <span className="label">Délai minimum (minutes)</span>
          <input className="field" type="number" value={data.settings.minLeadMinutes} onChange={(e) => setData({ ...data, settings: { ...data.settings, minLeadMinutes: Number(e.target.value) } })} />
        </label>
        <label className="block">
          <span className="label">Pas des créneaux (minutes)</span>
          <input className="field" type="number" value={data.settings.slotStepMin} onChange={(e) => setData({ ...data, settings: { ...data.settings, slotStepMin: Number(e.target.value) } })} />
        </label>
      </div>
      <h2 className="font-serif text-3xl">Textes légaux</h2>
      {(["fr", "nl", "en"] as const).map((locale) => (
        <label key={`p-${locale}`} className="block">
          <span className="label">Confidentialité {locale}</span>
          <textarea className="field min-h-40" value={data.privacy[locale]} onChange={(e) => setData({ ...data, privacy: { ...data.privacy, [locale]: e.target.value } })} />
        </label>
      ))}
      {(["fr", "nl", "en"] as const).map((locale) => (
        <label key={`c-${locale}`} className="block">
          <span className="label">Cookies {locale}</span>
          <textarea className="field min-h-32" value={data.cookies[locale]} onChange={(e) => setData({ ...data, cookies: { ...data.cookies, [locale]: e.target.value } })} />
        </label>
      ))}
      <button className="btn" type="submit">
        Enregistrer les contenus
      </button>
      <Note text={note} />
    </form>
  );
}
