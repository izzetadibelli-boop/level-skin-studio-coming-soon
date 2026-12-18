import { ReservationsPaused } from "@/components/public/ReservationsPaused";
import { RESERVATIONS_ENABLED } from "@/lib/features";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { Logo } from "@/components/Logo";
import { getSession } from "@/lib/auth";
import { getContent } from "@/lib/content";
import { isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const content = await getContent();
  return { title: content.copy.meta.login[locale] };
}

export default async function LoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  if (!isLocale(locale)) notFound();
  // Reservations passive: show the polite notice instead (code below stays intact).
  if (!RESERVATIONS_ENABLED) return <ReservationsPaused locale={locale} />;
  const content = await getContent();
  const session = await getSession();
  if (session?.role === "ADMIN") redirect("/admin");
  if (session?.role === "CUSTOMER") redirect(`/${locale}/account`);
  return (
    <div className="mx-auto max-w-md px-4 pb-24 pt-8 text-center sm:px-6 md:pt-16">
      <Logo className="mx-auto h-32 w-32" />
      <p className="eyebrow mt-2">Level Skin Studio</p>
      <h1 className="mt-3 font-serif text-5xl md:text-6xl">{content.copy.auth.loginTitle[locale]}</h1>
      <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-mute">{content.copy.auth.loginLede[locale]}</p>
      <div className="mt-8 text-left">
        <AuthForm locale={locale} mode="login" next={query.next} />
      </div>
    </div>
  );
}
