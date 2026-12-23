import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RichText } from "@/components/RichText";
import { getContent } from "@/lib/content";
import { HIDE_DEMO_CONTENT } from "@/lib/features";
import { isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const content = await getContent();
  return { title: content.copy.legal.cookiesTitle[locale] };
}

export default async function CookiesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const content = await getContent();
  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 pt-12 sm:px-6 md:pt-20">
      <div className="lux-glass-strong px-5 py-10 sm:px-10 md:py-14">
      <p className="eyebrow eyebrow-dash">{content.copy.legal.cookiesTitle[locale]}</p>
      <h1 className="mt-3 font-serif text-5xl md:text-6xl">{content.copy.legal.cookiesTitle[locale]}</h1>
      {HIDE_DEMO_CONTENT ? null : <p className="mt-6 border border-line bg-cream p-4 text-sm">{content.copy.legal.note[locale]}</p>}
      <div className="mt-8">
        <RichText text={content.cookies[locale]} />
      </div>
      </div>
    </div>
  );
}
