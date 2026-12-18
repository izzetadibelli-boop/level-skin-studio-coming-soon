import { ReservationsPaused } from "@/components/public/ReservationsPaused";
import { RESERVATIONS_ENABLED, reservationsPausedCopy } from "@/lib/features";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookingWizard } from "@/components/booking/BookingWizard";
import { getSession } from "@/lib/auth";
import { getContent } from "@/lib/content";
import { formatDuration, formatPrice } from "@/lib/format";
import { isLocale, l3 } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { brusselsToday } from "@/lib/time";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const content = await getContent();
  if (!RESERVATIONS_ENABLED) return { title: `${reservationsPausedCopy.eyebrow[locale]} — Level Skin Studio` };
  return { title: content.copy.meta.booking[locale] };
}

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ service?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  if (!isLocale(locale)) notFound();
  // Reservations passive: show the polite notice instead (code below stays intact).
  const contentCheck = await getContent();
  if (!contentCheck.settings.reservationsEnabled) return <ReservationsPaused locale={locale} />;
  const [services, practitioners, session, content] = await Promise.all([
    prisma.service.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    prisma.practitioner.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
      include: { services: true },
    }),
    getSession(),
    getContent(),
  ]);
  const user = session ? await prisma.user.findUnique({ where: { id: session.uid } }) : null;
  return (
    <div className="pt-16 md:pt-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="eyebrow">{content.copy.booking.eyebrow[locale]}</p>
        <h1 className="mt-3 font-serif text-4xl sm:text-5xl xl:text-7xl">{content.copy.booking.title[locale]}</h1>
        <p className="mt-5 max-w-xl text-mute">{content.copy.booking.lede[locale]}</p>
      </div>
      <div className="mt-12">
        <BookingWizard
          locale={locale}
          today={brusselsToday()}
          initialServiceId={services.some((service) => service.id === query.service) ? query.service : undefined}
          me={user ? { name: user.name, email: user.email, phone: user.phone } : null}
          services={services.map((service) => ({
            id: service.id,
            name: l3(locale, service.nameFr, service.nameNl, service.nameEn),
            description: l3(locale, service.descriptionFr, service.descriptionNl, service.descriptionEn),
            category: l3(locale, service.categoryFr, service.categoryNl, service.categoryEn),
            price: service.priceCents > 0 ? formatPrice(service.priceCents, locale) : content.copy.servicesPage.consult[locale],
            duration: service.priceCents > 0 ? formatDuration(service.durationMin, locale) : "",
            imageUrl: service.imageUrl,
          }))}
          practitioners={practitioners.map((person) => ({
            id: person.id,
            name: person.name,
            title: l3(locale, person.titleFr, person.titleNl, person.titleEn),
            imageUrl: person.imageUrl,
            serviceIds: person.services.map((link) => link.serviceId),
          }))}
        />
      </div>
    </div>
  );
}
