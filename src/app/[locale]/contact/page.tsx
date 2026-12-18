import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/content";
import { dayName, formatTime } from "@/lib/format";
import { isLocale } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { HIDE_DEMO_CONTENT } from "@/lib/features";
import { ContactForm } from "@/components/public/ContactForm";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const content = await getContent();
  return { title: content.copy.meta.contact[locale] };
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [content, hours, closed] = await Promise.all([
    getContent(),
    HIDE_DEMO_CONTENT ? Promise.resolve([]) : prisma.openingHour.findMany(),
    HIDE_DEMO_CONTENT ? Promise.resolve([]) : prisma.closedDay.findMany({ orderBy: { date: "asc" }, take: 8 }),
  ]);
  const contact = content.contact;
  const ordered = [...hours].sort((a, b) => ((a.weekday + 6) % 7) - ((b.weekday + 6) % 7));
  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-12 sm:px-6 md:pt-20">
      <div className="grid gap-12 md:grid-cols-2">
      <div className="min-w-0">
        <p className="eyebrow">Contact</p>
        <h1 className="mt-3 font-serif text-4xl sm:text-5xl xl:text-7xl">{content.copy.nav.contact[locale]}</h1>
        <p className="mt-6 text-mute">{content.copy.contactPage.lede[locale]}</p>
        <p className="mt-8 font-serif text-3xl">
          {contact.address}
          <br />
          {contact.postalCity}
          <br />
          {contact.country}
        </p>
        {contact.addressNote[locale] ? <p className="mt-2 text-sm text-mute">{contact.addressNote[locale]}</p> : null}
        <div className="mt-8 space-y-2 text-sm">
          {contact.phoneDisplay ? (
          <p>
            <span className="eyebrow mr-3">{content.copy.contactPage.phone[locale]}</span>
            <a className="underline" href={`tel:${contact.phoneTel}`}>
              {contact.phoneDisplay}
            </a>
          </p>
          ) : null}
          <p>
            <span className="eyebrow mr-3">{content.copy.contactPage.email[locale]}</span>
            <a className="underline" href={`mailto:${contact.email}`}>
              {contact.email}
            </a>
          </p>
        </div>
        {contact.whatsapp || contact.instagram ? (
        <div className="mt-8 flex flex-wrap gap-3">
          {contact.whatsapp ? (
          <a className="btn" href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noreferrer">
            {content.copy.contactPage.whatsapp[locale]}
          </a>
          ) : null}
          {contact.instagram ? (
          <a className="btn-ghost btn" href={contact.instagram} target="_blank" rel="noreferrer">
            {contact.instagramHandle}
          </a>
          ) : null}
        </div>
        ) : null}
        {contact.accessNote[locale] ? <p className="mt-8 max-w-md text-sm leading-relaxed text-mute">{contact.accessNote[locale]}</p> : null}
        {ordered.length > 0 ? (
        <>
        <h2 className="mt-12 font-serif text-3xl">{content.copy.contactPage.hours[locale]}</h2>
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {ordered.map((row) => (
            <li key={row.weekday} className="flex justify-between py-3 text-sm">
              <span>{dayName(row.weekday, locale)}</span>
              <span>{row.closed ? content.copy.contactPage.closed[locale] : `${formatTime(row.startMin)} – ${formatTime(row.endMin)}`}</span>
            </li>
          ))}
        </ul>
        </>
        ) : null}
        {closed.length > 0 ? (
          <ul className="mt-4 space-y-1 text-sm text-mute">
            {closed.map((day) => (
              <li key={day.id}>
                {day.date} · {day.reason}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <div className="min-w-0">
        <ContactForm locale={locale} />
      </div>
      </div>
      <div className="mt-12">
        <iframe title={content.copy.contactPage.map[locale]} src={contact.mapEmbed} className="h-[320px] w-full max-w-full border border-line sm:h-[520px]" loading="lazy" />
      </div>
    </div>
  );
}
