import { NextResponse } from "next/server";
import { buildIcsFile } from "@/lib/calendar";
import { getContent } from "@/lib/content";
import { l3, type Locale } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!token || token.length < 16) {
    return new NextResponse("Not found", { status: 404 });
  }
  const appointment = await prisma.appointment.findUnique({
    where: { manageToken: token },
    include: { service: true, practitioner: true },
  });
  if (!appointment || appointment.status === "CANCELLED") {
    return new NextResponse("Not found", { status: 404 });
  }
  const content = await getContent();
  const locale: Locale = appointment.locale === "nl" || appointment.locale === "en" ? appointment.locale : "fr";
  const serviceName = l3(locale, appointment.service.nameFr, appointment.service.nameNl, appointment.service.nameEn);
  const studio = content.settings.studioName || "Level Skin Studio";
  const address = `${content.contact.address}, ${content.contact.postalCity}`;
  const siteBase = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.levelskinstudio.be").replace(/\/$/, "");
  const manageUrl = `${siteBase}/${locale}/booking/confirmation/${appointment.manageToken}`;
  const withLine = appointment.practitioner?.name
    ? `${l3(locale, "Avec", "Bij", "With")}: ${appointment.practitioner.name}\n`
    : "";
  const description = `${serviceName}\n${withLine}${l3(locale, "Référence", "Referentie", "Reference")}: ${appointment.id.slice(-8).toUpperCase()}\n${content.contact.addressNote[locale]}\n\n${manageUrl}`;

  const ics = buildIcsFile({
    id: appointment.id,
    date: appointment.date,
    startMin: appointment.startMin,
    endMin: appointment.endMin,
    title: `${serviceName} — ${studio}`,
    description,
    location: address,
    url: manageUrl,
  });

  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="level-skin-studio-${appointment.date}.ics"`,
      "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
    },
  });
}
