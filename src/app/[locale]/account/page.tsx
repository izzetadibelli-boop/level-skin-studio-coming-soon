import { ReservationsPaused } from "@/components/public/ReservationsPaused";
import { RESERVATIONS_ENABLED } from "@/lib/features";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getContent } from "@/lib/content";
import { formatDateLong, formatTime } from "@/lib/format";
import { isLocale, l3 } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { brusselsNow } from "@/lib/time";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const content = await getContent();
  return { title: content.copy.meta.account[locale] };
}

export default async function AccountPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  // Reservations passive: show the polite notice instead (code below stays intact).
  if (!RESERVATIONS_ENABLED) return <ReservationsPaused locale={locale} />;
  const [session, content] = await Promise.all([getSession(), getContent()]);
  if (!session) redirect(`/${locale}/account/login`);
  const user = await prisma.user.findUnique({ where: { id: session.uid } });
  if (!user) redirect(`/${locale}/account/login`);
  const appointments = await prisma.appointment.findMany({
    where: { OR: [{ customerId: user.id }, { customerEmail: { equals: user.email, mode: "insensitive" } }] },
    include: { service: true, practitioner: true },
    orderBy: [{ date: "asc" }, { startMin: "asc" }],
  });
  const now = brusselsNow();
  const upcoming = appointments.filter((item) => item.status === "CONFIRMED" && (item.date > now.date || (item.date === now.date && item.endMin >= now.minutes)));
  const past = appointments.filter((item) => !upcoming.includes(item));
  return (
    <div className="mx-auto max-w-4xl px-4 pb-24 pt-12 sm:px-6 md:pt-20">
      <p className="eyebrow">{content.copy.meta.account[locale]}</p>
      <h1 className="mt-3 font-serif text-5xl">
        {content.copy.account.hello[locale]}, {user.name.split(" ")[0]}
      </h1>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={`/${locale}/booking`} className="btn">
          {content.copy.account.book[locale]}
        </Link>
        <Link href={`/${locale}/account/profile`} className="btn-ghost btn">
          {content.copy.account.profile[locale]}
        </Link>
        <form action="/api/auth/logout" method="post">
          <input type="hidden" name="next" value={`/${locale}`} />
          <button className="btn-ghost btn" type="submit">
            {content.copy.account.logout[locale]}
          </button>
        </form>
      </div>
      <section className="mt-14">
        <h2 className="font-serif text-3xl">{content.copy.account.upcoming[locale]}</h2>
        {upcoming.length === 0 ? <p className="mt-4 text-mute">{content.copy.account.emptyUp[locale]}</p> : null}
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {upcoming.map((item) => (
            <li key={item.id}>
              <Link href={`/${locale}/account/appointments/${item.id}`} className="flex flex-wrap items-baseline justify-between gap-3 py-4 hover:bg-cream">
                <span>
                  <span className="block font-serif text-2xl">{l3(locale, item.service.nameFr, item.service.nameNl, item.service.nameEn)}</span>
                  <span className="text-sm text-mute">{item.practitioner?.name ?? content.copy.confirm.studio[locale]}</span>
                </span>
                <span className="text-right">
                  <span className="block text-sm">{formatDateLong(item.date, locale)} · {formatTime(item.startMin)}</span>
                  <span className="mt-1 inline-block text-[11px] uppercase tracking-[0.16em] text-mute underline underline-offset-4">
                    {l3(locale, "Gérer / Annuler", "Beheren / Annuleren", "Manage / Cancel")}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-14">
        <h2 className="font-serif text-3xl">{content.copy.account.past[locale]}</h2>
        {past.length === 0 ? <p className="mt-4 text-mute">{content.copy.account.emptyPast[locale]}</p> : null}
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {past.map((item) => (
            <li key={item.id} className="flex flex-wrap items-baseline justify-between gap-3 py-4">
              <span>
                <span className="block font-serif text-2xl">{l3(locale, item.service.nameFr, item.service.nameNl, item.service.nameEn)}</span>
                <span className="text-sm text-mute">{content.copy.status[item.status as "CONFIRMED" | "CANCELLED" | "COMPLETED"]?.[locale] ?? content.copy.status.COMPLETED[locale]}</span>
              </span>
              <span className="text-sm text-mute">
                {formatDateLong(item.date, locale)} · {formatTime(item.startMin)}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
