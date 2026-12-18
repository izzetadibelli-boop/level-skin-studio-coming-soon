import { compare, hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { getSession, sameOrigin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "BAD" }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { id: session.uid } });
  if (!user) return NextResponse.json({ error: "BAD" }, { status: 401 });
  const body = (await req.json()) as {
    name?: string;
    email?: string;
    phone?: string;
    locale?: string;
    currentPassword?: string;
    newPassword?: string;
  };
  const email = String(body.email ?? user.email).trim().toLowerCase();
  const name = String(body.name ?? user.name).trim();
  if (name.length < 2 || !email.includes("@")) return NextResponse.json({ error: "BAD" }, { status: 400 });
  if (email !== user.email) {
    const taken = await prisma.user.findUnique({ where: { email } });
    if (taken) return NextResponse.json({ error: "EXISTS" }, { status: 409 });
  }
  const data: { name: string; email: string; phone: string; locale: string; passwordHash?: string } = {
    name,
    email,
    phone: String(body.phone ?? "").trim(),
    locale: body.locale === "nl" || body.locale === "en" ? body.locale : "fr",
  };
  if (body.newPassword) {
    if (body.newPassword.length < 8) return NextResponse.json({ error: "SHORT" }, { status: 400 });
    const ok = user.passwordHash ? await compare(String(body.currentPassword ?? ""), user.passwordHash) : false;
    if (!ok) return NextResponse.json({ error: "BAD" }, { status: 401 });
    data.passwordHash = await hash(body.newPassword, 10);
  }
  await prisma.user.update({ where: { id: user.id }, data });
  if (email !== user.email) {
    await prisma.appointment.updateMany({ where: { customerId: user.id }, data: { customerEmail: email, customerName: name } });
  }
  return NextResponse.json({ ok: true });
}
