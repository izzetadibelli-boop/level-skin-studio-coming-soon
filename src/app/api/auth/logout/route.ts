import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth";

function cleared(response: NextResponse) {
  response.cookies.set({
    name: SESSION_COOKIE,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}

export async function POST(req: Request) {
  const type = req.headers.get("content-type") ?? "";
  if (type.includes("application/x-www-form-urlencoded") || type.includes("multipart/form-data")) {
    const form = await req.formData();
    const next = String(form.get("next") ?? "/fr");
    const target = next.startsWith("/") && !next.startsWith("//") ? next : "/fr";
    return cleared(NextResponse.redirect(new URL(target, req.url), 303));
  }
  return cleared(NextResponse.json({ ok: true }));
}
