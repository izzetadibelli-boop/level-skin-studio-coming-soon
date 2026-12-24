import { ReservationsPaused } from "@/components/public/ReservationsPaused";
import { RESERVATIONS_ENABLED } from "@/lib/features";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { Logo } from "@/components/Logo";
import { getContent } from "@/lib/content";
import { isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const content = await getContent();
  return { title: content.copy.meta.signup[locale] };
}

export default async function SignupPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  // Reservations passive: show the polite notice instead (code below stays intact).
  if (!RESERVATIONS_ENABLED) return <ReservationsPaused locale={locale} />;
  const content = await getContent();
  return (
    <div className="mx-auto max-w-md px-4 pb-24 pt-10 text-center sm:px-6">
      <Logo className="mx-auto h-44 w-44" />
      <h1 className="mt-2 font-serif text-5xl">{content.copy.auth.signupTitle[locale]}</h1>
      <div className="mt-8 text-left">
        <AuthForm locale={locale} mode="signup" />
      </div>
    </div>
  );
}
