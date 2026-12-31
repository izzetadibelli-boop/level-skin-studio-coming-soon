"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { SlotPicker } from "@/components/booking/SlotPicker";
import { usePhrase } from "@/components/public/CopyProvider";
import { errorText, type Locale } from "@/lib/i18n";

export type BookService = {
  id: string;
  name: string;
  description: string;
  category: string;
  price: string;
  duration: string;
  imageUrl: string;
};

export type BookPractitioner = {
  id: string;
  name: string;
  title: string;
  imageUrl: string;
  serviceIds: string[];
};

export function BookingWizard({
  locale,
  today,
  services,
  practitioners,
  initialServiceId,
  me,
}: {
  locale: Locale;
  today: string;
  services: BookService[];
  practitioners: BookPractitioner[];
  initialServiceId?: string;
  me: { name: string; email: string; phone: string } | null;
}) {
  const router = useRouter();
  const { copy, t } = usePhrase(locale);
  const steps = t(copy.booking.steps).split("|");
  const [step, setStep] = useState(initialServiceId ? 1 : 0);
  const [serviceId, setServiceId] = useState(initialServiceId ?? "");
  const [practitionerId, setPractitionerId] = useState("any");
  const [slot, setSlot] = useState<{ date: string; startMin: number } | null>(null);
  const initialParts = (me?.name ?? "").trim().split(/\s+/).filter(Boolean);
  const [firstName, setFirstName] = useState(initialParts[0] ?? "");
  const [lastName, setLastName] = useState(initialParts.slice(1).join(" "));
  const [email, setEmail] = useState(me?.email ?? "");
  const [phone, setPhone] = useState(me?.phone ?? "");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const eligible = useMemo(
    () => practitioners.filter((person) => person.serviceIds.includes(serviceId)),
    [practitioners, serviceId],
  );
  const service = services.find((item) => item.id === serviceId);

  async function submit() {
    setPending(true);
    setError("");
    const res = await fetch("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        serviceId,
        practitionerId: practitionerId === "any" ? null : practitionerId,
        date: slot?.date,
        startMin: slot?.startMin,
        name: `${firstName.trim()} ${lastName.trim()}`.trim(),
        email,
        phone,
        notes,
        locale,
      }),
    });
    const data = (await res.json()) as { token?: string; error?: string };
    setPending(false);
    if (!res.ok || !data.token) {
      setError(errorText(locale, data.error ?? "GENERIC", copy.errors));
      if (data.error === "SLOT_TAKEN" || data.error === "SLOT_BLOCKED") setStep(2);
      return;
    }
    router.push(`/${locale}/booking/confirmation/${data.token}`);
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 pb-24 sm:px-6 lg:grid-cols-[200px_minmax(0,1fr)]">
      <ol className="flex min-w-0 gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
        {steps.map((label, index) => (
          <li key={label} className="shrink-0">
            <button
              type="button"
              onClick={() => {
                if (index < step) setStep(index);
              }}
              className={`inline-flex min-h-11 items-center text-left text-[11px] uppercase tracking-[0.14em] ${index === step ? "text-ink" : "text-mute"}`}
            >
              0{index + 1} {label}
            </button>
          </li>
        ))}
      </ol>
      <div>
        {step === 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {services.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setServiceId(item.id);
                  setPractitionerId("any");
                  setSlot(null);
                  setStep(1);
                }}
                className={`border p-6 text-left ${serviceId === item.id ? "border-ink" : "border-line bg-cream"}`}
              >
                <p className="eyebrow">{item.category}</p>
                <h2 className="mt-2 font-serif text-3xl">{item.name}</h2>
                <p className="mt-2 text-sm leading-relaxed text-mute">{item.description}</p>
                <p className="mt-4 text-sm">
                  {item.duration ? `${item.price} · ${item.duration}` : item.price}
                </p>
              </button>
            ))}
          </div>
        ) : null}

        {step === 1 ? (
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => {
                setPractitionerId("any");
                setSlot(null);
                setStep(2);
              }}
              className={`block w-full border p-5 text-left ${practitionerId === "any" ? "border-ink" : "border-line"}`}
            >
              <span className="font-serif text-3xl">{t(copy.booking.any)}</span>
              <span className="mt-2 block text-sm text-mute">{t(copy.booking.anyHint)}</span>
            </button>
            {eligible.map((person) => (
              <button
                key={person.id}
                type="button"
                onClick={() => {
                  setPractitionerId(person.id);
                  setSlot(null);
                  setStep(2);
                }}
                className={`flex w-full items-center gap-4 border p-4 text-left ${practitionerId === person.id ? "border-ink" : "border-line"}`}
              >
                {person.imageUrl ? (
                  <img src={person.imageUrl} alt="" className="h-16 w-16 object-cover object-top" />
                ) : (
                  <span className="grid h-16 w-16 place-items-center bg-deep font-serif text-xl">{person.name.slice(0, 1)}</span>
                )}
                <span>
                  <span className="block font-serif text-2xl">{person.name}</span>
                  <span className="text-sm text-mute">{person.title}</span>
                </span>
              </button>
            ))}
            {eligible.length === 0 ? <p className="text-sm text-mute">{t(copy.booking.nonePract)}</p> : null}
            <button type="button" className="text-[11px] uppercase tracking-[0.18em] text-mute" onClick={() => setStep(0)}>
              {t(copy.booking.back)}
            </button>
          </div>
        ) : null}

        {step === 2 ? (
          <div>
            <SlotPicker
              serviceId={serviceId}
              practitionerId={practitionerId}
              locale={locale}
              today={today}
              value={slot}
              onChange={setSlot}
            />
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button type="button" className="btn-ghost btn" onClick={() => setStep(1)}>
                {t(copy.booking.back)}
              </button>
              <button type="button" className="btn" disabled={!slot} onClick={() => slot && setStep(3)}>
                {t(copy.booking.continue)}
              </button>
            </div>
          </div>
        ) : null}

        {step === 3 ? (
          <form
            className="max-w-lg space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              void submit();
            }}
          >
            {service && slot ? (
              <p className="border border-line bg-cream p-4 text-sm">
                {service.duration ? `${service.name} · ${service.price} · ${service.duration}` : `${service.name} · ${service.price}`}
              </p>
            ) : null}
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="label">{locale === "nl" ? "Achternaam" : locale === "en" ? "Last name" : "Nom"}</span>
                <input className="field" required minLength={1} value={lastName} onChange={(e) => setLastName(e.target.value)} autoComplete="family-name" />
              </label>
              <label className="block">
                <span className="label">{locale === "nl" ? "Voornaam" : locale === "en" ? "First name" : "Prénom"}</span>
                <input className="field" required minLength={1} value={firstName} onChange={(e) => setFirstName(e.target.value)} autoComplete="given-name" />
              </label>
            </div>
            <label className="block">
              <span className="label">{t(copy.booking.email)}</span>
              <input className="field" required type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            </label>
            <label className="block">
              <span className="label">{t(copy.booking.phone)}</span>
              <input className="field" required type="tel" minLength={6} value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
            </label>
            <label className="block">
              <span className="label">{t(copy.booking.notes)}</span>
              <textarea className="field min-h-28" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={t(copy.booking.notesPh)} />
            </label>
            {!me ? (
              <p className="text-sm text-mute">
                {t(copy.booking.accountHint)}{" "}
                <a className="underline" href={`/${locale}/account/login`}>
                  {t(copy.booking.login)}
                </a>
              </p>
            ) : null}
            {error ? <p className="text-sm text-ink">{error}</p> : null}
            <div className="flex flex-col gap-3 sm:flex-row">
              <button type="button" className="btn-ghost btn" onClick={() => setStep(2)}>
                {t(copy.booking.back)}
              </button>
              <button type="submit" className="btn" disabled={pending}>
                {pending ? t(copy.booking.sending) : t(copy.booking.confirm)}
              </button>
            </div>
          </form>
        ) : null}
      </div>
    </div>
  );
}
