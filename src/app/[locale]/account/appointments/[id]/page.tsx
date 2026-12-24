import { ReservationsPaused } from "@/components/public/ReservationsPaused";
import { RESERVATIONS_ENABLED } from "@/lib/features";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ManagePanel } from "@/components/booking/ManagePanel";
import { getSession } from "@/lib/auth";
import { getContent } from "@/lib/content";
import { formatDateLong, formatDuration, formatPrice, formatTime } from "@/lib/format";
import { isLocale, l3 } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { brusselsToday, canModify } from "@/lib/time";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const content = await getContent();
  return { title: content.copy.account.detail[locale] };
}

export default async function AppointmentPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  // Reservations passive: show the polite notice instead (code below stays intact).
  if (!RESERVATIONS_ENABLED) return <ReservationsPaused locale={locale} />;
  const session = await getSession();
  if (!session) redirect(`/${locale}/account/login?next=/${locale}/account/appointments/${id}`);
  const user = await prisma.user.findUnique({ where: { id: session.uid } });
  if (!user) redirect(`/${locale}/account/login`);
  const appointment = await prisma.appointment.findUnique({ where: { id }, include: { service: true, practitioner: true } });
  if (!appointment) notFound();
  const owns = appointment.customerId === user.id || appointment.customerEmail.toLowerCase() === user.email.toLowerCase();
  if (!owns && session.role !== "ADMIN") notFound();
  const content = await getContent();
  const allowed = appointment.status === "CONFIRMED" && canModify(appointment.date, appointment.startMin, content.settings.cancellationHours);
  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 pt-12 sm:px-6 md:pt-20">
      <Link href={`/${locale}/account`} className="text-[11px] uppercase tracking-[0.18em] text-mute">
        ← {content.copy.meta.account[locale]}
      </Link>
      <h1 className="mt-4 font-serif text-5xl">{l3(locale, appointment.service.nameFr, appointment.service.nameNl, appointment.service.nameEn)}</h1>
      <p className="mt-4 text-lg">
        {formatDateLong(appointment.date, locale)} · {formatTime(appointment.startMin)}
      </p>
      <p className="mt-2 text-mute">
        {appointment.service.priceCents > 0
          ? `${formatDuration(appointment.service.durationMin, locale)} · ${formatPrice(appointment.service.priceCents, locale)} · `
          : `${content.copy.servicesPage.consult[locale]} · `}
        {appointment.practitioner?.name ?? content.copy.confirm.studio[locale]}
      </p>
      <p className="mt-4 text-sm uppercase tracking-[0.16em]">{content.copy.status[appointment.status as "CONFIRMED" | "CANCELLED" | "COMPLETED"]?.[locale] ?? content.copy.status.CONFIRMED[locale]}</p>
      {appointment.status === "CANCELLED" ? (
        <p className="mt-6 max-w-xl whitespace-pre-line text-mute">{content.copy.confirm.cancelled[locale]}</p>
      ) : null}
      <ManagePanel
        locale={locale}
        today={brusselsToday()}
        serviceId={appointment.serviceId}
        practitionerId={appointment.practitionerId}
        appointmentId={appointment.id}
        canModify={allowed}
        status={appointment.status}
        policy={content.copy.manage.policy[locale].replace("{hours}", String(content.settings.cancellationHours))}
      />
    </div>
  );
}
