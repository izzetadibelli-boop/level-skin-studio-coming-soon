import { compare } from "bcryptjs";
import { NextResponse } from "next/server";
import { loginFailed, loginLimited, loginOk, sameOrigin, sessionCookie, signSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  const body = (await req.json()) as { email?: string; username?: string; password?: string };
  const loginId = String(body.email ?? body.username ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  if (!loginId || !password) return NextResponse.json({ error: "BAD" }, { status: 401 });
  if (loginLimited(loginId)) return NextResponse.json({ error: "RATE" }, { status: 429 });
  const user = await prisma.user.findFirst({
    where: { OR: [{ email: loginId }, { username: loginId }] },
  });
  const valid = user?.passwordHash ? await compare(password, user.passwordHash) : false;
  if (!user || !valid || (user.role !== "ADMIN" && user.role !== "CUSTOMER")) {
    loginFailed(loginId);
    return NextResponse.json({ error: "BAD" }, { status: 401 });
  }
  loginOk(loginId);
  const token = await signSession({ uid: user.id, role: user.role as "ADMIN" | "CUSTOMER" });
  const cookie = sessionCookie(token);
  const res = NextResponse.json({ ok: true, role: user.role });
  res.cookies.set(cookie.name, cookie.value, cookie.options);
  return res;
}
