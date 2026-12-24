"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImageSlot } from "@/components/admin/ImageSlot";
import { postAdmin } from "@/components/admin/client";
import type { SiteBundle } from "@/lib/defaults";
import type { L10n } from "@/lib/i18n";

const langs = ["fr", "nl", "en"] as const;
type Lang = (typeof langs)[number];

const labels: Record<string, Record<string, string>> = {
  nav: {
    home: "Accueil",
    services: "Soins",
    about: "Le studio",
    aboutMe: "About me",
    gallery: "Galerie",
    contact: "Contact",
    book: "Bouton réserver",
    signIn: "Connexion",
    myAccount: "Mon compte",
    adminLink: "Administration",
    logout: "Déconnexion",
    menu: "Menu",
    close: "Fermer",
  },
  footer: {
    visit: "Titre de l’adresse",
    hours: "Titre des horaires",
    legal: "Titre des informations",
    rights: "Droits",
    note: "Texte sous le logo",
    privacy: "Lien confidentialité",
  },
  home: {
    book: "Bouton rendez-vous",
    discover: "Bouton découvrir",
    servicesEyebrow: "Surtitre de la carte",
    servicesTitle: "Titre de la carte",
    allServices: "Lien tous les soins",
    stories: "Titre des avis",
    gallery: "Titre de la galerie",
    seeGallery: "Lien vers la galerie",
    ctaTitle: "Titre de l’appel",
    ctaText: "Texte de l’appel",
  },
  servicesPage: {
    lede: "Introduction",
    book: "Bouton réserver",
    consult: "Mention quand le prix est 0",
    empty: "Message si aucun soin",
    concerns: "Introduction des listes à puces",
  },
  aboutPage: { team: "Titre de l’équipe", teamLede: "Texte de l’équipe" },
  galleryPage: { lede: "Introduction", empty: "Message si la galerie est vide" },
  contactPage: {
    lede: "Introduction",
    phone: "Libellé téléphone",
    email: "Libellé e-mail",
    whatsapp: "Bouton WhatsApp",
    hours: "Titre des horaires",
    closed: "Mot « fermé »",
    map: "Titre de la carte",
  },
  meta: {
    home: "Titre accueil",
    services: "Titre soins",
    about: "Titre studio",
    gallery: "Titre galerie",
    contact: "Titre contact",
    booking: "Titre réservation",
    account: "Titre compte",
    privacy: "Titre confidentialité",
    cookies: "Titre cookies",
    login: "Titre connexion",
    signup: "Titre inscription",
    confirmation: "Titre confirmation",
  },
  cookie: { text: "Texte de la bannière", accept: "Accepter", refuse: "Refuser", more: "Lien en savoir plus" },
  booking: {
    eyebrow: "Surtitre",
    title: "Titre",
    lede: "Introduction",
    steps: "Étapes, séparées par |",
    any: "Sans préférence",
    anyHint: "Explication",
    continue: "Continuer",
    back: "Retour",
    confirm: "Confirmer",
    name: "Nom",
    email: "E-mail",
    phone: "Téléphone",
    notes: "Note",
    notesPh: "Indication de la note",
    noSlots: "Aucun créneau",
    pickDay: "Choisir un jour",
    pickService: "Choisir un soin",
    accountHint: "Déjà un compte",
    login: "Se connecter",
    sending: "En cours",
    nonePract: "Aucune praticienne",
  },
  confirm: {
    title: "Titre",
    text: "Texte",
    when: "Quand",
    service: "Soin",
    with: "Avec",
    studio: "Le studio",
    ref: "Référence",
    cancelled: "Annulé",
    completed: "Passé",
    addToAccount: "Créer un compte",
    backHome: "Retour à l’accueil",
  },
  manage: {
    cancel: "Annuler",
    reschedule: "Déplacer",
    keep: "Conserver",
    confirmCancel: "Confirmer l’annulation",
    saveMove: "Enregistrer le nouvel horaire",
    policy: "Règle ({hours} = délai)",
    locked: "Délai dépassé",
    doneCancel: "Message d’annulation",
    doneMove: "Message de déplacement",
  },
  account: {
    hello: "Bonjour",
    upcoming: "À venir",
    past: "Passés",
    emptyUp: "Aucun rendez-vous à venir",
    emptyPast: "Aucun rendez-vous passé",
    profile: "Profil",
    logout: "Déconnexion",
    book: "Nouveau rendez-vous",
    save: "Enregistrer",
    saved: "Profil mis à jour",
    password: "Nouveau mot de passe",
    currentPassword: "Mot de passe actuel",
    language: "Langue",
    detail: "Détail",
  },
  auth: {
    loginTitle: "Titre connexion",
    loginLede: "Texte sous le titre",
    signupTitle: "Titre inscription",
    identifier: "E-mail ou identifiant",
    password: "Mot de passe",
    submitLogin: "Bouton entrer",
    submitSignup: "Bouton créer",
    noAccount: "Pas de compte",
    hasAccount: "Déjà inscrite",
    demo: "Compte exemple",
    bad: "Identifiants incorrects",
    exists: "Compte déjà existant",
    short: "Mot de passe trop court",
    forgot: "Mot de passe oublié",
    forgotLede: "Texte de la page",
    forgotSent: "Message d’envoi",
    resetTitle: "Nouveau mot de passe",
    confirmPassword: "Confirmer",
    mismatch: "Mots de passe différents",
    expired: "Lien expiré",
    resetDone: "Mot de passe enregistré",
    rate: "Trop de tentatives",
  },
  status: { CONFIRMED: "Confirmé", CANCELLED: "Annulé", COMPLETED: "Terminé" },
  errors: {
    SLOT_TAKEN: "Créneau pris",
    POLICY: "Modification impossible",
    INVALID: "Informations à vérifier",
    RATE: "Trop de réservations",
    NOT_FOUND: "Introuvable",
    GENERIC: "Erreur générale",
  },
  legal: { note: "Avertissement", privacyTitle: "Titre confidentialité", cookiesTitle: "Titre cookies", eyebrow: "Surtitre" },
  notFound: { text: "Page introuvable", home: "Bouton accueil" },
};

const areas = new Set(["lede", "text", "ctaText", "teamLede", "policy", "locked", "demo", "forgotLede", "loginLede", "note"]);

function Field({ label, value, onChange, area = false }: { label: string; value: string; onChange: (value: string) => void; area?: boolean }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {area ? (
        <textarea className="field min-h-28" value={value} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input className="field" value={value} onChange={(event) => onChange(event.target.value)} />
      )}
    </label>
  );
}

export function ContentStudio({ initial, gallery }: { initial: SiteBundle; gallery: { url: string; alt: string }[] }) {
  const router = useRouter();
  const [data, setData] = useState(initial);
  const [lang, setLang] = useState<Lang>("fr");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  function setCopy(group: keyof SiteBundle["copy"], key: string, value: string) {
    const current = data.copy[group] as Record<string, L10n>;
    setData({
      ...data,
      copy: { ...data.copy, [group]: { ...current, [key]: { ...current[key], [lang]: value } } },
    });
  }

  async function save() {
    setError("");
    setSaved(false);
    try {
      await postAdmin({ action: "saveContent", content: data });
      setSaved(true);
      router.refresh();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur");
    }
  }

  const groups = Object.keys(labels) as (keyof SiteBundle["copy"])[];

  return (
    <div className="space-y-8">
      <div className="sticky top-0 z-20 flex flex-col gap-3 border border-line bg-paper/95 py-3 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <div className="grid grid-cols-3 gap-2 sm:flex">
          {langs.map((item) => (
            <button key={item} type="button" className={`btn px-2 ${lang === item ? "" : "btn-ghost"}`} onClick={() => setLang(item)}>
              {item === "fr" ? "FR" : item === "nl" ? "NL" : "EN"}
            </button>
          ))}
        </div>
        <button type="button" className="btn w-full sm:w-auto" onClick={() => void save()}>
          Enregistrer
        </button>
      </div>
      {saved ? <p className="border border-line bg-cream px-4 py-3 text-sm">Enregistré. Le site public utilise ces textes et ces images.</p> : null}
      {error ? <p className="text-sm">{error}</p> : null}

      <details open className="border border-line bg-cream p-5">
        <summary className="cursor-pointer font-serif text-3xl">Arrière-plan du site (Photo, opacité & flou)</summary>
        <div className="mt-4 space-y-4">
          <ImageSlot
            label="Photo d’arrière-plan du site"
            value={data.background.image}
            onChange={(value) => setData({ ...data, background: { ...data.background, image: value } })}
            gallery={gallery}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="label">Opacité de la photo ({Math.round(data.background.opacity * 100)}%)</span>
              <input
                type="range"
                min="0.05"
                max="0.85"
                step="0.01"
                value={data.background.opacity}
                onChange={(e) => setData({ ...data, background: { ...data.background, opacity: Number(e.target.value) } })}
                className="mt-2 w-full"
              />
            </label>
            <label className="block text-sm">
              <span className="label">Flou / Flu ({data.background.blur}px)</span>
              <input
                type="range"
                min="0"
                max="14"
                step="0.5"
                value={data.background.blur}
                onChange={(e) => setData({ ...data, background: { ...data.background, blur: Number(e.target.value) } })}
                className="mt-2 w-full"
              />
            </label>
          </div>
          <div className="relative h-32 overflow-hidden border border-line bg-cream">
            <img
              src={data.background.image || "/media/studio-bg.jpg"}
              alt="Aperçu"
              className="h-full w-full object-cover"
              style={{ opacity: data.background.opacity, filter: `blur(${data.background.blur}px) saturate(0.88) brightness(1.03)` }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="font-serif text-2xl text-ink">Aperçu du fond</span>
            </div>
          </div>
        </div>
      </details>

      <details className="border border-line bg-cream p-5">
        <summary className="cursor-pointer font-serif text-3xl">Bandeau du haut</summary>
        <div className="mt-4 space-y-3">
          <label className="flex gap-2 text-sm">
            <input type="checkbox" checked={data.notice.enabled} onChange={(event) => setData({ ...data, notice: { ...data.notice, enabled: event.target.checked } })} />
            Afficher le bandeau
          </label>
          <Field label="Texte du bandeau" area value={data.notice.text[lang]} onChange={(value) => setData({ ...data, notice: { ...data.notice, text: { ...data.notice.text, [lang]: value } } })} />
        </div>
      </details>

      <details open className="border border-line bg-cream p-5">
        <summary className="cursor-pointer font-serif text-3xl">Accueil — image et titres</summary>
        <div className="mt-4 space-y-3">
          <Field label="Surtitre" value={data.hero.eyebrow[lang]} onChange={(value) => setData({ ...data, hero: { ...data.hero, eyebrow: { ...data.hero.eyebrow, [lang]: value } } })} />
          <Field label="Titre" value={data.hero.title[lang]} onChange={(value) => setData({ ...data, hero: { ...data.hero, title: { ...data.hero.title, [lang]: value } } })} />
          <Field label="Texte" area value={data.hero.subtitle[lang]} onChange={(value) => setData({ ...data, hero: { ...data.hero, subtitle: { ...data.hero.subtitle, [lang]: value } } })} />
          <Field label="Description de l’image" value={data.hero.imageAlt[lang]} onChange={(value) => setData({ ...data, hero: { ...data.hero, imageAlt: { ...data.hero.imageAlt, [lang]: value } } })} />
          <ImageSlot label="Image principale" value={data.hero.image} gallery={gallery} onChange={(url) => setData({ ...data, hero: { ...data.hero, image: url } })} />
        </div>
      </details>

      <details open className="border border-line bg-cream p-5">
        <summary className="cursor-pointer font-serif text-3xl">Le studio</summary>
        <div className="mt-4 space-y-3">
          <Field label="Surtitre" value={data.about.eyebrow[lang]} onChange={(value) => setData({ ...data, about: { ...data.about, eyebrow: { ...data.about.eyebrow, [lang]: value } } })} />
          <Field label="Titre" value={data.about.title[lang]} onChange={(value) => setData({ ...data, about: { ...data.about, title: { ...data.about.title, [lang]: value } } })} />
          <Field label="Texte" area value={data.about.body[lang]} onChange={(value) => setData({ ...data, about: { ...data.about, body: { ...data.about.body, [lang]: value } } })} />
          <Field label="Description de l’image" value={data.about.imageAlt[lang]} onChange={(value) => setData({ ...data, about: { ...data.about, imageAlt: { ...data.about.imageAlt, [lang]: value } } })} />
          <ImageSlot label="Portrait" value={data.about.image} gallery={gallery} onChange={(url) => setData({ ...data, about: { ...data.about, image: url } })} />
        </div>
      </details>

      <details open className="border border-line bg-cream p-5">
        <summary className="cursor-pointer font-serif text-3xl">About me</summary>
        <div className="mt-4 space-y-3">
          <Field label="Surtitre" value={data.aboutMe.eyebrow[lang]} onChange={(value) => setData({ ...data, aboutMe: { ...data.aboutMe, eyebrow: { ...data.aboutMe.eyebrow, [lang]: value } } })} />
          <Field label="Titre" value={data.aboutMe.title[lang]} onChange={(value) => setData({ ...data, aboutMe: { ...data.aboutMe, title: { ...data.aboutMe.title, [lang]: value } } })} />
          <Field label="Texte" area value={data.aboutMe.body[lang]} onChange={(value) => setData({ ...data, aboutMe: { ...data.aboutMe, body: { ...data.aboutMe.body, [lang]: value } } })} />
          <Field label="Description de l’image" value={data.aboutMe.imageAlt[lang]} onChange={(value) => setData({ ...data, aboutMe: { ...data.aboutMe, imageAlt: { ...data.aboutMe.imageAlt, [lang]: value } } })} />
          <ImageSlot label="Portrait" value={data.aboutMe.image} gallery={gallery} onChange={(url) => setData({ ...data, aboutMe: { ...data.aboutMe, image: url } })} />
        </div>
      </details>

      <details open className="border border-line bg-cream p-5">
        <summary className="cursor-pointer font-serif text-3xl">Nos marques</summary>
        <div className="mt-4 space-y-3">
          <Field label="Surtitre" value={data.brands.eyebrow[lang]} onChange={(value) => setData({ ...data, brands: { ...data.brands, eyebrow: { ...data.brands.eyebrow, [lang]: value } } })} />
          <Field label="Titre" value={data.brands.title[lang]} onChange={(value) => setData({ ...data, brands: { ...data.brands, title: { ...data.brands.title, [lang]: value } } })} />
          <Field label="Texte" area value={data.brands.text[lang]} onChange={(value) => setData({ ...data, brands: { ...data.brands, text: { ...data.brands.text, [lang]: value } } })} />
          {data.brands.images.map((image, index) => (
            <div key={`${image}-${index}`} className="space-y-2">
              <ImageSlot
                label={`Image ${index + 1}`}
                value={image}
                gallery={gallery}
                onChange={(url) => {
                  const images = [...data.brands.images];
                  images[index] = url;
                  setData({ ...data, brands: { ...data.brands, images } });
                }}
              />
              <button
                type="button"
                className="text-[11px] uppercase tracking-[0.14em] text-mute"
                onClick={() => setData({ ...data, brands: { ...data.brands, images: data.brands.images.filter((_, item) => item !== index) } })}
              >
                Retirer cette image
              </button>
            </div>
          ))}
          <button type="button" className="btn-ghost btn" onClick={() => setData({ ...data, brands: { ...data.brands, images: [...data.brands.images, ""] } })}>
            Ajouter une image
          </button>
        </div>
      </details>

      <details className="border border-line bg-cream p-5">
        <summary className="cursor-pointer font-serif text-3xl">Blocs de catégories</summary>
        <div className="mt-4 space-y-4">
          <p className="text-sm text-mute">Le nom français doit être exactement celui de la catégorie des soins.</p>
          {data.categoryBlocks.map((block, index) => (
            <div key={`${block.matchFr}-${index}`} className="space-y-2 border border-line p-4">
              <Field
                label="Nom français de la catégorie"
                value={block.matchFr}
                onChange={(value) => {
                  const categoryBlocks = [...data.categoryBlocks];
                  categoryBlocks[index] = { ...block, matchFr: value };
                  setData({ ...data, categoryBlocks });
                }}
              />
              <Field label="Surtitre" value={block.kicker[lang]} onChange={(value) => {
                const categoryBlocks = [...data.categoryBlocks];
                categoryBlocks[index] = { ...block, kicker: { ...block.kicker, [lang]: value } };
                setData({ ...data, categoryBlocks });
              }} />
              <Field label="Introduction" area value={block.intro[lang]} onChange={(value) => {
                const categoryBlocks = [...data.categoryBlocks];
                categoryBlocks[index] = { ...block, intro: { ...block.intro, [lang]: value } };
                setData({ ...data, categoryBlocks });
              }} />
              <Field label="Note sous la catégorie" area value={block.note[lang]} onChange={(value) => {
                const categoryBlocks = [...data.categoryBlocks];
                categoryBlocks[index] = { ...block, note: { ...block.note, [lang]: value } };
                setData({ ...data, categoryBlocks });
              }} />
            </div>
          ))}
        </div>
      </details>

      <details open className="border border-line bg-cream p-5">
        <summary className="cursor-pointer font-serif text-3xl">Contact et réseaux</summary>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {(
            [
              ["address", "Adresse"],
              ["postalCity", "Code et ville"],
              ["country", "Pays"],
              ["phoneDisplay", "Téléphone affiché"],
              ["phoneTel", "Téléphone du lien"],
              ["email", "E-mail"],
              ["whatsapp", "WhatsApp (chiffres)"],
              ["instagram", "Lien Instagram"],
              ["instagramHandle", "Compte Instagram"],
            ] as const
          ).map(([key, label]) => (
            <Field key={key} label={label} value={data.contact[key]} onChange={(value) => setData({ ...data, contact: { ...data.contact, [key]: value } })} />
          ))}
          <Field label="Note sous l’adresse" area value={data.contact.addressNote[lang]} onChange={(value) => setData({ ...data, contact: { ...data.contact, addressNote: { ...data.contact.addressNote, [lang]: value } } })} />
          <Field label="Accès" area value={data.contact.accessNote[lang]} onChange={(value) => setData({ ...data, contact: { ...data.contact, accessNote: { ...data.contact.accessNote, [lang]: value } } })} />
          <Field label="Carte (lien d’intégration)" value={data.contact.mapEmbed} onChange={(value) => setData({ ...data, contact: { ...data.contact, mapEmbed: value } })} />
        </div>
      </details>

      {groups.map((group) => {
        const current = data.copy[group] as Record<string, L10n>;
        return (
          <details key={group} className="border border-line bg-cream p-5">
            <summary className="cursor-pointer font-serif text-3xl">
              {group === "nav"
                ? "Menu"
                : group === "footer"
                  ? "Pied de page"
                  : group === "home"
                    ? "Textes de l’accueil"
                    : group === "servicesPage"
                      ? "Page soins"
                      : group === "aboutPage"
                        ? "Page studio — équipe"
                        : group === "galleryPage"
                          ? "Page galerie"
                          : group === "contactPage"
                            ? "Page contact"
                            : group === "cookie"
                              ? "Bannière cookies"
                              : group === "booking"
                                ? "Réservation"
                                : group === "confirm"
                                  ? "Confirmation"
                                  : group === "manage"
                                    ? "Annulation et déplacement"
                                    : group === "account"
                                      ? "Espace cliente"
                                      : group === "auth"
                                        ? "Connexion"
                                        : group === "legal"
                                          ? "Pages légales — titres"
                                          : group === "notFound"
                                            ? "Page introuvable"
                                            : group === "errors"
                                              ? "Messages d’erreur"
                                              : group === "status"
                                                ? "Statuts"
                                                : "Titres des pages"}
            </summary>
            <div className="mt-4 space-y-3">
              {Object.keys(current).map((key) => (
                <Field
                  key={key}
                  label={labels[group]?.[key] ?? key}
                  area={areas.has(key) || (current[key]?.[lang]?.length ?? 0) > 90}
                  value={current[key]?.[lang] ?? ""}
                  onChange={(value) => setCopy(group, key, value)}
                />
              ))}
            </div>
          </details>
        );
      })}

      <details className="border border-line bg-cream p-5">
        <summary className="cursor-pointer font-serif text-3xl">Avis</summary>
        <div className="mt-4 space-y-4">
          {data.testimonials.map((item, index) => (
            <div key={`${item.name}-${index}`} className="space-y-2 border border-line p-4">
              <Field label="Nom" value={item.name} onChange={(value) => {
                const testimonials = [...data.testimonials];
                testimonials[index] = { ...item, name: value };
                setData({ ...data, testimonials });
              }} />
              <Field label="Rôle" value={item.role[lang]} onChange={(value) => {
                const testimonials = [...data.testimonials];
                testimonials[index] = { ...item, role: { ...item.role, [lang]: value } };
                setData({ ...data, testimonials });
              }} />
              <Field label="Citation" area value={item.quote[lang]} onChange={(value) => {
                const testimonials = [...data.testimonials];
                testimonials[index] = { ...item, quote: { ...item.quote, [lang]: value } };
                setData({ ...data, testimonials });
              }} />
            </div>
          ))}
        </div>
      </details>

      <details className="border border-line bg-cream p-5">
        <summary className="cursor-pointer font-serif text-3xl">Réglages de réservation</summary>
        <div className="mt-4 space-y-4">
          <label className="flex items-center gap-3 border border-line bg-paper/60 p-3 text-sm">
            <input
              type="checkbox"
              checked={data.settings.reservationsEnabled}
              onChange={(e) => setData({ ...data, settings: { ...data.settings, reservationsEnabled: e.target.checked } })}
            />
            <span>Activer les réservations en ligne sur le site public (désactivé par défaut)</span>
          </label>
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Nom du studio" value={data.settings.studioName} onChange={(value) => setData({ ...data, settings: { ...data.settings, studioName: value } })} />
          <Field label="Annulation possible jusqu’à (heures)" value={String(data.settings.cancellationHours)} onChange={(value) => setData({ ...data, settings: { ...data.settings, cancellationHours: Number(value) } })} />
          <Field label="Rappel (heures avant)" value={String(data.settings.reminderHours)} onChange={(value) => setData({ ...data, settings: { ...data.settings, reminderHours: Number(value) } })} />
          <Field label="Délai minimum avant un rendez-vous (minutes)" value={String(data.settings.minLeadMinutes)} onChange={(value) => setData({ ...data, settings: { ...data.settings, minLeadMinutes: Number(value) } })} />
          <Field label="Pas des créneaux (minutes)" value={String(data.settings.slotStepMin)} onChange={(value) => setData({ ...data, settings: { ...data.settings, slotStepMin: Number(value) } })} />
          <Field label="Jours visibles à l’avance" value={String(data.settings.horizonDays)} onChange={(value) => setData({ ...data, settings: { ...data.settings, horizonDays: Number(value) } })} />
        </div>
        </div>
      </details>

      <details className="border border-line bg-cream p-5">
        <summary className="cursor-pointer font-serif text-3xl">Textes légaux</summary>
        <div className="mt-4 space-y-3">
          <Field label="Confidentialité" area value={data.privacy[lang]} onChange={(value) => setData({ ...data, privacy: { ...data.privacy, [lang]: value } })} />
          <Field label="Cookies" area value={data.cookies[lang]} onChange={(value) => setData({ ...data, cookies: { ...data.cookies, [lang]: value } })} />
        </div>
      </details>

      <button type="button" className="btn" onClick={() => void save()}>
        Enregistrer
      </button>
    </div>
  );
}
