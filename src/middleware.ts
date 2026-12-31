import { NextResponse, type NextRequest } from "next/server";

const LOCALES = ["fr", "nl", "en"];

const CANONICAL = "https://www.levelskinstudio.be";
const SKIP = /^\/(?:_next\/static|_next\/image|brand|media|uploads)(?:\/|$)|^\/(?:api|admin)(?:\/|$)|\.[^/]+$/;

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  // Old Render address (e.g. bookmarked admin link) -> official domain. Keep the health check reachable.
  const host = (req.headers.get("x-forwarded-host") || req.headers.get("host") || "").toLowerCase();
  if (host.endsWith(".onrender.com") && pathname !== "/api/health") {
    return NextResponse.redirect(`${CANONICAL}${pathname}${search}`, 308);
  }
  if (SKIP.test(pathname)) return NextResponse.next();
  // "/" renders the luxury welcome page (no locale redirect).
  if (pathname === "/") return NextResponse.next();
  // Redirect legacy GoDaddy parking path (used by printed QR code) straight to Welcome page.
  const lower = pathname.replace(/\/+$/, "").toLowerCase();
  if (lower === "/lander" || lower === "/fr/lander" || lower === "/nl/lander" || lower === "/en/lander") {
    const url = req.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url, 308);
  }
  const seg = pathname.split("/")[1];
  if (!LOCALES.includes(seg)) {
    const url = req.nextUrl.clone();
    url.pathname = `/fr${pathname}`;
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
