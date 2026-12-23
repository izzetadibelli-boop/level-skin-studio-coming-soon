import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/content";
import { dayName, formatTime } from "@/lib/format";
import { isLocale } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { HIDE_DEMO_CONTENT } from "@/lib/features";
import { ContactForm } from "@/components/public/ContactForm";
import { IconClock, IconInstagram, IconMail, IconMapPin, IconPhone } from "@/components/public/LuxuryIcons";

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
      <div className="grid gap-10 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-12">
      <div className="min-w-0">
        <p className="rise eyebrow eyebrow-dash">Contact</p>
        <h1 className="rise rise-delay mt-5 font-serif text-4xl sm:text-5xl xl:text-7xl">{content.copy.nav.contact[locale]}</h1>
        <span className="lux-rule mt-7" aria-hidden="true" />
        <p className="rise rise-delay-2 mt-6 text-mute">{content.copy.contactPage.lede[locale]}</p>

        <div className="mt-8 grid gap-4">
          <div className="lux-glass flex items-start gap-4 p-5">
            <span className="lux-medallion"><IconMapPin size={22} /></span>
            <div className="min-w-0">
              <p className="font-serif text-2xl leading-snug sm:text-3xl">
                {contact.address}
                <br />
                {contact.postalCity}
                <br />
                {contact.country}
              </p>
              {contact.addressNote[locale] ? <p className="mt-2 text-sm text-mute">{contact.addressNote[locale]}</p> : null}
            </div>
          </div>
          {contact.phoneDisplay ? (
          <div className="lux-glass flex items-center gap-4 p-5">
            <span className="lux-medallion"><IconPhone size={22} /></span>
            <div className="min-w-0">
              <p className="eyebrow">{content.copy.contactPage.phone[locale]}</p>
              <a className="mt-1 inline-block text-base hover:text-[#8a6a40]" href={"tel:" + contact.phoneTel}>
                {contact.phoneDisplay}
              </a>
            </div>
          </div>
          ) : null}
          <div className="lux-glass flex items-center gap-4 p-5">
            <span className="lux-medallion"><IconMail size={22} /></span>
            <div className="min-w-0">
              <p className="eyebrow">{content.copy.contactPage.email[locale]}</p>
              <a className="mt-1 inline-block break-all text-base hover:text-[#8a6a40]" href={"mailto:" + contact.email}>
                {contact.email}
              </a>
            </div>
          </div>
          {contact.instagram ? (
          <div className="lux-glass flex items-center gap-4 p-5">
            <span className="lux-medallion"><IconInstagram size={22} /></span>
            <a className="text-base hover:text-[#8a6a40]" href={contact.instagram} target="_blank" rel="noreferrer">
              {contact.instagramHandle}
            </a>
          </div>
          ) : null}
        </div>
        {contact.whatsapp ? (
        <div className="mt-6 flex flex-wrap gap-3">
          <a className="btn" href={"https://wa.me/" + contact.whatsapp} target="_blank" rel="noreferrer">
            {content.copy.contactPage.whatsapp[locale]}
          </a>
        </div>
        ) : null}
        {contact.accessNote[locale] ? <p className="mt-8 max-w-md text-sm leading-relaxed text-mute">{contact.accessNote[locale]}</p> : null}
        {ordered.length > 0 ? (
        <div className="lux-glass mt-6 p-5">
        <h2 className="flex items-center gap-3 font-serif text-3xl"><IconClock size={22} className="text-[#9a7a4e]" />{content.copy.contactPage.hours[locale]}</h2>
        <ul className="mt-4 divide-y divide-[#c5a880]/30 border-y border-[#c5a880]/30">
          {ordered.map((row) => (
            <li key={row.weekday} className="flex justify-between py-3 text-sm">
              <span>{dayName(row.weekday, locale)}</span>
              <span>{row.closed ? content.copy.contactPage.closed[locale] : formatTime(row.startMin) + " – " + formatTime(row.endMin)}</span>
            </li>
          ))}
        </ul>
        </div>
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
      <div className="lss-reveal lux-frame mt-12 p-1.5 sm:p-2">
        <iframe title={content.copy.contactPage.map[locale]} src={contact.mapEmbed} className="block h-[320px] w-full max-w-full border-0 sm:h-[520px]" loading="lazy" />
      </div>
    </div>
  );
}
