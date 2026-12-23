"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n";

const TO = "info@levelskinstudio.be";

type T = {
  title: string;
  lede: string;
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
  addressPh: string;
  email: string;
  message: string;
  messagePh: string;
  required: string;
  send: string;
  sending: string;
  success: string;
  error: string;
  fallback: string;
  privacy: string;
};

const COPY: Record<Locale, T> = {
  fr: {
    title: "Écrivez-nous",
    lede: "Une question sur un soin ? Laissez-nous vos coordonnées, nous vous répondrons avec plaisir.",
    firstName: "Prénom",
    lastName: "Nom",
    phone: "Téléphone",
    address: "Adresse",
    addressPh: "Rue, numéro, code postal, ville",
    email: "Adresse e-mail",
    message: "Votre message",
    messagePh: "Posez-nous votre question ou précisez le soin qui vous intéresse...",
    required: "* Champs obligatoires",
    send: "Envoyer le message",
    sending: "Envoi en cours...",
    success: "Merci pour votre message. Nous vous répondrons dans les plus brefs délais.",
    error: "Votre message n'a pas pu être envoyé pour le moment.",
    fallback: "Envoyez-le-nous directement par e-mail",
    privacy: "Vos données sont utilisées uniquement pour répondre à votre demande.",
  },
  nl: {
    title: "Schrijf ons",
    lede: "Een vraag over een behandeling? Laat uw gegevens achter, wij antwoorden u graag.",
    firstName: "Voornaam",
    lastName: "Achternaam",
    phone: "Telefoon",
    address: "Adres",
    addressPh: "Straat, nummer, postcode, gemeente",
    email: "E-mailadres",
    message: "Uw bericht",
    messagePh: "Stel uw vraag of vermeld de behandeling waarin u geïnteresseerd bent...",
    required: "* Verplichte velden",
    send: "Bericht versturen",
    sending: "Bezig met versturen...",
    success: "Bedankt voor uw bericht. Wij antwoorden u zo snel mogelijk.",
    error: "Uw bericht kon momenteel niet worden verzonden.",
    fallback: "Stuur het ons rechtstreeks per e-mail",
    privacy: "Uw gegevens worden uitsluitend gebruikt om op uw vraag te antwoorden.",
  },
  en: {
    title: "Write to us",
    lede: "A question about a treatment? Leave us your details and we will be happy to reply.",
    firstName: "First name",
    lastName: "Last name",
    phone: "Phone",
    address: "Address",
    addressPh: "Street, number, postcode, city",
    email: "Email address",
    message: "Your message",
    messagePh: "Ask us your question or tell us which treatment you are interested in...",
    required: "* Required fields",
    send: "Send message",
    sending: "Sending...",
    success: "Thank you for your message. We will reply as soon as possible.",
    error: "Your message could not be sent right now.",
    fallback: "Send it to us directly by email",
    privacy: "Your details are used only to answer your enquiry.",
  },
};

const SUBJECT: Record<Locale, string> = {
  fr: "Nouveau message — Level Skin Studio",
  nl: "Nieuw bericht — Level Skin Studio",
  en: "New message — Level Skin Studio",
};

type Status = "idle" | "sending" | "success" | "error";

export function ContactForm({ locale }: { locale: Locale }) {
  const t = COPY[locale];
  const [status, setStatus] = useState<Status>("idle");
  const [mailto, setMailto] = useState("mailto:" + TO);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const get = (k: string) => String(fd.get(k) ?? "").trim();
    const data = {
      prenom: get("firstName"),
      nom: get("lastName"),
      telephone: get("phone"),
      adresse: get("address"),
      email: get("email"),
      message: get("message"),
    };
    const body =
      "Prénom : " + data.prenom + "\nNom : " + data.nom + "\nTéléphone : " + data.telephone +
      "\nAdresse : " + data.adresse + "\nE-mail : " + data.email + "\n\n" + data.message;
    setMailto("mailto:" + TO + "?subject=" + encodeURIComponent(SUBJECT[locale]) + "&body=" + encodeURIComponent(body));
    if (get("_honey")) return; // bot
    setStatus("sending");
    try {
      let ok = false;
      try {
        const apiRes = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            firstName: data.prenom,
            lastName: data.nom,
            phone: data.telephone,
            address: data.adresse,
            email: data.email,
            message: data.message,
            locale,
            _honey: "",
          }),
        });
        if (apiRes.ok) ok = true;
      } catch {
        /* fallback to FormSubmit */
      }
      if (!ok) {
        const res = await fetch("https://formsubmit.co/ajax/" + TO, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            _subject: SUBJECT[locale],
            _template: "table",
            _captcha: "false",
            _honey: "",
            "Prénom": data.prenom,
            "Nom": data.nom,
            "Téléphone": data.telephone,
            "Adresse": data.adresse,
            email: data.email,
            "Message": data.message,
            _replyto: data.email,
          }),
        });
        const json = (await res.json().catch(() => ({}))) as { success?: unknown };
        ok = res.ok && (json.success === true || json.success === "true");
      }
      if (!ok) throw new Error("send failed");
      setStatus("success");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  const field =
    "lux-field mt-2 block w-full border border-[#c5a880]/45 bg-cream/70 px-3.5 py-3 text-[15px] text-ink outline-none placeholder:text-mute/60";
  const label = "eyebrow block text-ink-soft";

  return (
    <section aria-labelledby="contact-form-title" className="lux-glass-strong relative overflow-hidden p-5 sm:p-9 md:sticky md:top-[calc(var(--lss-header-h)+1.25rem)]">
      <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#c5a880]/80 to-transparent" aria-hidden="true" />
      <h2 id="contact-form-title" className="font-serif text-3xl sm:text-4xl">
        {t.title}
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-mute">{t.lede}</p>

      {status === "success" ? (
        <p role="status" className="lux-status mt-8 border border-[#c5a880]/50 bg-cream/80 p-5 font-serif text-xl leading-snug text-ink">
          {t.success}
        </p>
      ) : (
        <form onSubmit={onSubmit} className="mt-6" noValidate={false}>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="cf-first" className={label}>{t.firstName} *</label>
              <input id="cf-first" name="firstName" type="text" required autoComplete="given-name" maxLength={80} className={field} />
            </div>
            <div>
              <label htmlFor="cf-last" className={label}>{t.lastName} *</label>
              <input id="cf-last" name="lastName" type="text" required autoComplete="family-name" maxLength={80} className={field} />
            </div>
            <div>
              <label htmlFor="cf-phone" className={label}>{t.phone} *</label>
              <input id="cf-phone" name="phone" type="tel" required autoComplete="tel" maxLength={40} className={field} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="cf-address" className={label}>{t.address}</label>
              <input id="cf-address" name="address" type="text" autoComplete="street-address" placeholder={t.addressPh} maxLength={200} className={field} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="cf-email" className={label}>{t.email} *</label>
              <input id="cf-email" name="email" type="email" required autoComplete="email" maxLength={160} className={field} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="cf-message" className={label}>{t.message} *</label>
              <textarea id="cf-message" name="message" required rows={5} placeholder={t.messagePh} maxLength={4000} className={field + " resize-y"} />
            </div>
          </div>
          {/* Honeypot: hidden from people, filled by bots. */}
          <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
            <label htmlFor="cf-honey">Leave this field empty</label>
            <input id="cf-honey" name="_honey" type="text" tabIndex={-1} autoComplete="off" />
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button type="submit" className="btn w-full sm:w-auto" disabled={status === "sending"} aria-busy={status === "sending"}>
              {status === "sending" ? t.sending : t.send}
            </button>
            <span className="text-xs text-mute">{t.required}</span>
          </div>
          {status === "error" ? (
            <p role="alert" className="lux-status mt-5 border border-[#c5a880]/50 bg-cream/80 p-4 text-sm leading-relaxed text-ink">
              {t.error}{" "}
              <a className="underline" href={mailto}>
                {t.fallback}
              </a>
              .
            </p>
          ) : null}
          <p className="mt-5 text-xs leading-relaxed text-mute">{t.privacy}</p>
        </form>
      )}
    </section>
  );
}
