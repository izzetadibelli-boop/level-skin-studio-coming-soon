import { ReservationsPaused } from "@/components/public/ReservationsPaused";
import { RESERVATIONS_ENABLED } from "@/lib/features";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ProfileForm } from "@/components/account/ProfileForm";
import { getSession } from "@/lib/auth";
import { getContent } from "@/lib/content";
import { isLocale } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const content = await getContent();
  return { title: content.copy.account.profile[locale] };
}

export default async function ProfilePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  // Reservations passive: show the polite notice instead (code below stays intact).
  if (!RESERVATIONS_ENABLED) return <ReservationsPaused locale={locale} />;
  const [session, content] = await Promise.all([getSession(), getContent()]);
  if (!session) redirect(`/${locale}/account/login?next=/${locale}/account/profile`);
  const user = await prisma.user.findUnique({ where: { id: session.uid } });
  if (!user) redirect(`/${locale}/account/login`);
  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 pt-12 sm:px-6 md:pt-20">
      <p className="eyebrow">{content.copy.meta.account[locale]}</p>
      <h1 className="mt-3 font-serif text-5xl">{content.copy.account.profile[locale]}</h1>
      <div className="mt-10">
        <ProfileForm locale={locale} user={{ name: user.name, email: user.email, phone: user.phone, locale: user.locale }} />
      </div>
    </div>
  );
}
