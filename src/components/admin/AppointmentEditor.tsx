"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SlotPicker } from "@/components/booking/SlotPicker";
import { postAdmin } from "@/components/admin/client";

export function AppointmentEditor({
  today,
  services,
  practitioners,
  initial,
}: {
  today: string;
  services: { id: string; name: string; durationMin: number }[];
  practitioners: { id: string; name: string; serviceIds: string[] }[];
  initial?: {
    id: string;
    serviceId: string;
    practitionerId: string | null;
    date: string;
    startMin: number;
    name: string;
    email: string;
    phone: string;
    notes: string;
    status: string;
    locale: string;
  };
}) {
  const router = useRouter();
  const [serviceId, setServiceId] = useState(initial?.serviceId ?? services[0]?.id ?? "");
  const [practitionerId, setPractitionerId] = useState(initial?.practitionerId ?? "");
  const [slot, setSlot] = useState<{ date: string; startMin: number } | null>(
    initial ? { date: initial.date, startMin: initial.startMin } : null,
  );
  const [name, setName] = useState(initial?.name ?? "");
  const [email, setEmail] = useState(initial?.email ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [status, setStatus] = useState(initial?.status ?? "CONFIRMED");
  const [locale, setLocale] = useState(initial?.locale ?? "fr");
  const [note, setNote] = useState("");
  const eligible = practitioners.filter((person) => person.serviceIds.includes(serviceId));

  async function save() {
    setNote("");
    try {
      const result = await postAdmin({
        action: "saveAppointment",
        id: initial?.id,
        serviceId,
        practitionerId: practitionerId || null,
        date: slot?.date,
        startMin: slot?.startMin,
        name,
        email,
        phone,
        notes,
        status,
        locale,
      });
      setNote("Enregistré.");
      if (!initial?.id && result.id) router.push(`/admin/appointments/${result.id}`);
      else router.refresh();
    } catch (error) {
      setNote(error instanceof Error ? error.message : "Erreur");
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1fr]">
      <div className="space-y-3">
        <label className="block">
          <span className="label">Soin</span>
          <select className="field" value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name} · {service.durationMin} min
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="label">Praticienne</span>
          <select className="field" value={practitionerId} onChange={(e) => setPractitionerId(e.target.value)}>
            <option value="">Sans préférence</option>
            {eligible.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="label">Nom</span>
          <input className="field" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="block">
          <span className="label">E-mail</span>
          <input className="field" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="block">
          <span className="label">Téléphone</span>
          <input className="field" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </label>
        <label className="block">
          <span className="label">Statut</span>
          <select className="field" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="CONFIRMED">Confirmé</option>
            <option value="COMPLETED">Terminé</option>
            <option value="CANCELLED">Annulé</option>
          </select>
        </label>
        <label className="block">
          <span className="label">Langue du client</span>
          <select className="field" value={locale} onChange={(e) => setLocale(e.target.value)}>
            <option value="fr">Français</option>
            <option value="nl">Nederlands</option>
            <option value="en">English</option>
          </select>
        </label>
        <label className="block">
          <span className="label">Note</span>
          <textarea className="field min-h-24" value={notes} onChange={(e) => setNotes(e.target.value)} />
        </label>
        <button type="button" className="btn" onClick={() => void save()}>
          Enregistrer
        </button>
        {note ? <p className="text-sm">{note}</p> : null}
      </div>
      <SlotPicker
        serviceId={serviceId}
        practitionerId={practitionerId || "any"}
        locale="fr"
        today={today}
        staff
        ignoreId={initial?.id}
        value={slot}
        onChange={setSlot}
      />
    </div>
  );
}
