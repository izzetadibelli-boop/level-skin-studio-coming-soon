import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { sameOrigin } from "@/lib/auth";
import { sendPasswordReset } from "@/lib/email";
import type { Locale } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  const body = (await req.json()) as { email?: string; locale?: string };
  const email = String(body.email ?? "").trim().toLowerCase();
  const locale: Locale = body.locale === "nl" || body.locale === "en" ? body.locale : "fr";
  if (email.includes("@")) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (user) {
      const token = randomBytes(32).toString("hex");
      const tokenHash = createHash("sha256").update(token).digest("hex");
      await prisma.passwordReset.deleteMany({ where: { userId: user.id } });
      const row = await prisma.passwordReset.create({
        data: { userId: user.id, tokenHash, expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000) },
      });
      const link = `${siteUrl()}/${locale}/account/reset/${token}`;
      await sendPasswordReset(user.email, locale, link, row.id).catch((error) => console.error("reset mail", error));
    }
  }
  return NextResponse.json({ ok: true });
}
