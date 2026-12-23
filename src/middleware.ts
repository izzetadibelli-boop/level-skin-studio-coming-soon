import { NextResponse, type NextRequest } from "next/server";

const LOCALES = ["fr", "nl", "en"];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  // "/" renders the luxury welcome page (no locale redirect).
  if (pathname === "/") return NextResponse.next();
  const seg = pathname.split("/")[1];
  if (!LOCALES.includes(seg)) {
    const url = req.nextUrl.clone();
    url.pathname = `/fr${pathname}`;
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|brand|media|uploads|admin|.*\\..*).*)"],
};
