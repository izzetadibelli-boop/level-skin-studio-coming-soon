import { notFound } from "next/navigation";
import { ComingSoonView } from "@/components/public/ComingSoonView";
import { CopyProvider } from "@/components/public/CopyProvider";
import { CookieBanner } from "@/components/public/CookieBanner";
import { SetLang } from "@/components/public/SetLang";
import { SiteFooter } from "@/components/public/SiteFooter";
import { SiteHeader } from "@/components/public/SiteHeader";
import { LuxuryMotion } from "@/components/public/LuxuryMotion";
import { getSession } from "@/lib/auth";
import { getContent } from "@/lib/content";
import { isLocale } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { HIDE_DEMO_CONTENT } from "@/lib/features";

export const dynamic = "force-dynamic";

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const content = await getContent();
  if (content.comingSoon.enabled) {
    return (
      <>
        <SetLang locale={locale} />
        <ComingSoonView locale={locale} soon={content.comingSoon} />
      </>
    );
  }
  const [hours, session] = await Promise.all([HIDE_DEMO_CONTENT ? Promise.resolve([]) : prisma.openingHour.findMany(), getSession()]);
  const user = session ? await prisma.user.findUnique({ where: { id: session.uid }, select: { name: true, role: true } }) : null;
  const viewer = user && (user.role === "ADMIN" || user.role === "CUSTOMER") ? { name: user.name, role: user.role as "ADMIN" | "CUSTOMER" } : null;
  const reservationsEnabled = content.settings.reservationsEnabled;
  return (
    <>
      <SetLang locale={locale} />
      <div
        className="site-bg"
        aria-hidden="true"
        style={
          {
            "--site-bg-opacity": String(content.background.opacity),
            "--site-bg-blur": `${content.background.blur}px`,
          } as React.CSSProperties
        }
      >
        <img
          src={content.background.image || "/media/studio-bg.jpg"}
          alt=""
          loading="eager"
          decoding="sync"
          fetchPriority="high"
        />
      </div>
      <LuxuryMotion />
      <div className="site-shell">
      <CopyProvider copy={content.copy}>
      <SiteHeader
        locale={locale}
        reservationsEnabled={reservationsEnabled}
        notice={content.notice.enabled ? content.notice.text[locale] : null}
        viewer={viewer}
        labels={{
          home: content.copy.nav.home[locale],
          services: content.copy.nav.services[locale],
          about: content.copy.nav.about[locale],
          aboutMe: content.copy.nav.aboutMe[locale],
          gallery: content.copy.nav.gallery[locale],
          contact: content.copy.nav.contact[locale],
          book: content.copy.nav.book[locale],
          signIn: content.copy.nav.signIn[locale],
          myAccount: content.copy.nav.myAccount[locale],
          adminLink: content.copy.nav.adminLink[locale],
          logout: content.copy.nav.logout[locale],
          menu: content.copy.nav.menu[locale],
          close: content.copy.nav.close[locale],
        }}
      />
      <main className="lss-page">{children}</main>
      <SiteFooter
        locale={locale}
        reservationsEnabled={reservationsEnabled}
        address={content.contact.address}
        postalCity={content.contact.postalCity}
        phoneDisplay={content.contact.phoneDisplay}
        phoneTel={content.contact.phoneTel}
        email={content.contact.email}
        instagram={content.contact.instagram}
        instagramHandle={content.contact.instagramHandle}
        hours={hours}
        labels={{
          visit: content.copy.footer.visit[locale],
          hours: content.copy.footer.hours[locale],
          legal: content.copy.footer.legal[locale],
          rights: content.copy.footer.rights[locale],
          note: HIDE_DEMO_CONTENT ? "" : content.copy.footer.note[locale],
          closed: content.copy.contactPage.closed[locale],
          account: content.copy.nav.myAccount[locale],
          privacy: content.copy.footer.privacy[locale],
          cookies: content.copy.legal.cookiesTitle[locale],
          admin: content.copy.nav.adminLink[locale],
        }}
      />
      <CookieBanner locale={locale} />
      </CopyProvider>
      </div>
    </>
  );
}
