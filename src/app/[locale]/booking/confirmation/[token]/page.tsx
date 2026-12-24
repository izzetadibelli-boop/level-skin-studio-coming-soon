import { ReservationsPaused } from "@/components/public/ReservationsPaused";
import { RESERVATIONS_ENABLED } from "@/lib/features";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ManagePanel } from "@/components/booking/ManagePanel";
import { getContent } from "@/lib/content";
import { formatDateLong, formatDuration, formatPrice, formatTime } from "@/lib/format";
import { isLocale, l3 } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { brusselsToday, canModify } from "@/lib/time";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const content = await getContent();
  return { title: content.copy.meta.confirmation[locale] };
}

export default async function ConfirmationPage({ params }: { params: Promise<{ locale: string; token: string }> }) {
  const { locale, token } = await params;
  if (!isLocale(locale)) notFound();
  // Reservations passive: show the polite notice instead (code below stays intact).
  if (!RESERVATIONS_ENABLED) return <ReservationsPaused locale={locale} />;
  const appointment = await prisma.appointment.findUnique({
    where: { manageToken: token },
    include: { service: true, practitioner: true },
  });
  if (!appointment) notFound();
  const content = await getContent();
  const allowed = appointment.status === "CONFIRMED" && canModify(appointment.date, appointment.startMin, content.settings.cancellationHours);
  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 pt-12 sm:px-6 md:pt-20">
      <p className="eyebrow">{content.copy.booking.eyebrow[locale]}</p>
      <h1 className="mt-3 font-serif text-5xl md:text-6xl">
        {appointment.status === "CANCELLED"
          ? content.copy.confirm.cancelled[locale].split("\n\n")[0]
          : content.copy.confirm.title[locale]}
      </h1>
      <p className="mt-5 max-w-xl whitespace-pre-line text-mute">
        {appointment.status === "CANCELLED"
          ? content.copy.confirm.cancelled[locale].split("\n\n").slice(1).join("\n\n")
          : content.copy.confirm.text[locale]}
      </p>
      {appointment.status === "COMPLETED" ? <p className="mt-6">{content.copy.confirm.completed[locale]}</p> : null}
      <dl className="mt-10 divide-y divide-line border-y border-line">
        <Row
          label={content.copy.confirm.service[locale]}
          value={
            appointment.service.priceCents > 0
              ? `${l3(locale, appointment.service.nameFr, appointment.service.nameNl, appointment.service.nameEn)} · ${formatDuration(appointment.service.durationMin, locale)} · ${formatPrice(appointment.service.priceCents, locale)}`
              : `${l3(locale, appointment.service.nameFr, appointment.service.nameNl, appointment.service.nameEn)} · ${content.copy.servicesPage.consult[locale]}`
          }
        />
        <Row label={content.copy.confirm.when[locale]} value={`${formatDateLong(appointment.date, locale)} · ${formatTime(appointment.startMin)}`} />
        <Row label={content.copy.confirm.with[locale]} value={appointment.practitioner?.name ?? content.copy.confirm.studio[locale]} />
        <Row label={content.copy.confirm.ref[locale]} value={appointment.id.slice(-8).toUpperCase()} />
      </dl>
      <ManagePanel
        locale={locale}
        today={brusselsToday()}
        serviceId={appointment.serviceId}
        practitionerId={appointment.practitionerId}
        token={appointment.manageToken}
        appointmentId={appointment.id}
        canModify={allowed}
        status={appointment.status}
        policy={content.copy.manage.policy[locale].replace("{hours}", String(content.settings.cancellationHours))}
      />
      <p className="mt-8 border-l-2 border-[#96734E] bg-cream/70 px-4 py-3 text-sm text-mute">
        {content.copy.confirm.spamNote[locale]}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href={`/${locale}`} className="btn-ghost btn">
          {content.copy.confirm.backHome[locale]}
        </Link>
        <Link href={`/${locale}/account/signup`} className="btn">
          {content.copy.confirm.addToAccount[locale]}
        </Link>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 py-4 sm:grid-cols-[160px_1fr]">
      <dt className="eyebrow">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
