import { hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { sameOrigin, sessionCookie, signSession } from "@/lib/auth";
import { passwordIssue } from "@/lib/password";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  const body = (await req.json()) as { name?: string; email?: string; phone?: string; password?: string; locale?: string };
  const email = String(body.email ?? "").trim().toLowerCase();
  const name = String(body.name ?? "").trim();
  const phone = String(body.phone ?? "").trim();
  const password = String(body.password ?? "");
  const locale = body.locale === "nl" || body.locale === "en" ? body.locale : "fr";
  const issue = passwordIssue(password);
  if (name.length < 2 || !email.includes("@") || issue) {
    return NextResponse.json({ error: issue ?? "BAD" }, { status: 400 });
  }
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return NextResponse.json({ error: "EXISTS" }, { status: 409 });
  const user = await prisma.user.create({
    data: { email, name, phone, locale, role: "CUSTOMER", passwordHash: await hash(password, 10) },
  });
  await prisma.appointment.updateMany({
    where: { customerEmail: email, customerId: null },
    data: { customerId: user.id },
  });
  const token = await signSession({ uid: user.id, role: "CUSTOMER" });
  const cookie = sessionCookie(token);
  const res = NextResponse.json({ ok: true, role: "CUSTOMER" });
  res.cookies.set(cookie.name, cookie.value, cookie.options);
  return res;
}
