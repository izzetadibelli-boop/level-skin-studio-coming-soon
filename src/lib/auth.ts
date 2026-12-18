import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "lss_session";
const COOKIE = SESSION_COOKIE;

export type Session = { uid: string; role: "ADMIN" | "CUSTOMER" };

function secretKey() {
  const secret = process.env.SESSION_SECRET || process.env.AUTH_SECRET || "dev-only-insecure-secret-change-me";
  return new TextEncoder().encode(secret);
}

export async function signSession(session: Session) {
  return new SignJWT({ role: session.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(session.uid)
    .setIssuedAt()
    .setExpirationTime("14d")
    .sign(secretKey());
}

export async function readToken(token: string): Promise<Session | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey());
    const uid = payload.sub;
    const role = payload.role;
    if (typeof uid !== "string") return null;
    if (role !== "ADMIN" && role !== "CUSTOMER") return null;
    return { uid, role };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<Session | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  return readToken(token);
}

export function sessionCookie(token: string) {
  return {
    name: COOKIE,
    value: token,
    options: {
      httpOnly: true,
      sameSite: "lax" as const,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    },
  };
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") return null;
  return session;
}

export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

const attempts = new Map<string, { n: number; t: number }>();

export function loginLimited(key: string) {
  const now = Date.now();
  const row = attempts.get(key);
  if (!row || now - row.t > 10 * 60 * 1000) return false;
  return row.n >= 8;
}

export function loginFailed(key: string) {
  const now = Date.now();
  const row = attempts.get(key);
  if (!row || now - row.t > 10 * 60 * 1000) attempts.set(key, { n: 1, t: now });
  else attempts.set(key, { n: row.n + 1, t: row.t });
}

export function loginOk(key: string) {
  attempts.delete(key);
}
