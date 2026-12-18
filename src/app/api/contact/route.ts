import { NextResponse } from "next/server";
import { sameOrigin } from "@/lib/auth";
import { getContent } from "@/lib/content";
import { prisma } from "@/lib/prisma";

function clean(v: unknown, max: number) {
  return String(v ?? "").trim().slice(0, max);
}

export async function POST(req: Request) {
  try {
    if (!sameOrigin(req)) return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
    const body = (await req.json()) as Record<string, unknown>;
    if (clean(body._honey, 40)) return NextResponse.json({ ok: true });
    const firstName = clean(body.firstName, 80);
    const lastName = clean(body.lastName, 80);
    const phone = clean(body.phone, 40);
    const address = clean(body.address, 200);
    const email = clean(body.email, 160);
    const message = clean(body.message, 4000);
    const locale = body.locale === "nl" || body.locale === "en" ? body.locale : "fr";
    if (!firstName || !lastName || !phone || !email || !message || !email.includes("@")) {
      return NextResponse.json({ error: "INVALID" }, { status: 400 });
    }
    const saved = await prisma.contactMessage.create({
      data: { firstName, lastName, phone, address, email, message, locale },
    });
    await prisma.notification.create({
      data: {
        type: "CONTACT",
        title: "Message de " + firstName + " " + lastName,
        body: email + " · " + phone + " — " + message.slice(0, 140),
      },
    });
    try {
      const apiKey = process.env.RESEND_API_KEY;
      if (apiKey) {
        const content = await getContent();
        const to = content.contact.email || "info@levelskinstudio.be";
        const from = process.env.MAIL_FROM || "Level Skin Studio <onboarding@resend.dev>";
        const text = [
          "Prénom : " + firstName,
          "Nom : " + lastName,
          "Téléphone : " + phone,
          "Adresse : " + (address || "—"),
          "E-mail : " + email,
          "",
          message,
        ].join("\n");
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: "Bearer " + apiKey, "Content-Type": "application/json" },
          body: JSON.stringify({
            from,
            to: [to],
            reply_to: email,
            subject: "Nouveau message — " + firstName + " " + lastName,
            text,
          }),
        });
      }
    } catch {
      /* ignore email failure */
    }
    return NextResponse.json({ ok: true, id: saved.id });
  } catch {
    return NextResponse.json({ error: "SERVER" }, { status: 500 });
  }
}
