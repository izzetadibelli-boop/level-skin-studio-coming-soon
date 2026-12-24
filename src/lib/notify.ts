import { sendAdminMail, sendCustomerMail } from "./email";
import { formatDateLong, formatTime } from "./format";
import { prisma } from "./prisma";

type Notified = {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string | null;
  notes?: string | null;
  status?: string | null;
  date: string;
  startMin: number;
  endMin: number;
  locale: string;
  manageToken: string;
  service: { nameFr: string; nameNl: string; nameEn: string; priceCents: number; durationMin: number };
  practitioner: { name: string } | null;
};

const titles = {
  booking: "Nouveau rendez-vous",
  cancellation: "Rendez-vous annulé",
  reschedule: "Rendez-vous modifié",
  reminder: "Rappel client envoyé",
} as const;

export async function notifyAppointment(appointment: Notified, kind: "booking" | "cancellation" | "reschedule" | "reminder", nonce?: string) {
  const stamp = nonce ?? `${appointment.date}-${appointment.startMin}`;
  const when = `${formatDateLong(appointment.date, "fr")} · ${formatTime(appointment.startMin)}`;
  await prisma.notification.create({
    data: {
      type: kind.toUpperCase(),
      title: titles[kind],
      body: `${appointment.customerName}${appointment.customerPhone ? ` · ${appointment.customerPhone}` : ""} · ${appointment.customerEmail} · ${appointment.service.nameFr} · ${when}${appointment.practitioner ? ` · ${appointment.practitioner.name}` : ""}`,
      appointmentId: appointment.id,
    },
  });
  await Promise.all([
    sendCustomerMail(appointment, kind, stamp),
    sendAdminMail(appointment, kind, stamp),
  ]);
}
