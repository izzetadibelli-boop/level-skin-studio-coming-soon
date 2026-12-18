import { createHash } from "node:crypto";
import { hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { sameOrigin, sessionCookie, signSession } from "@/lib/auth";
import { passwordIssue } from "@/lib/password";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  const body = (await req.json()) as { token?: string; password?: string };
  const token = String(body.token ?? "");
  const password = String(body.password ?? "");
  const issue = passwordIssue(password);
  if (!token || issue) return NextResponse.json({ error: issue ?? "BAD" }, { status: 400 });
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const row = await prisma.passwordReset.findUnique({ where: { tokenHash }, include: { user: true } });
  if (!row || row.expiresAt.getTime() < Date.now()) return NextResponse.json({ error: "EXPIRED" }, { status: 400 });
  await prisma.user.update({ where: { id: row.userId }, data: { passwordHash: await hash(password, 10) } });
  await prisma.passwordReset.deleteMany({ where: { userId: row.userId } });
  const role = row.user.role === "ADMIN" ? "ADMIN" : "CUSTOMER";
  const session = await signSession({ uid: row.user.id, role });
  const cookie = sessionCookie(session);
  const res = NextResponse.json({ ok: true, role });
  res.cookies.set(cookie.name, cookie.value, cookie.options);
  return res;
}
