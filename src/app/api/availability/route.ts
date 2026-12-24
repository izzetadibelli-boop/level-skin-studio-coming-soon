import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { datesWithSlots, slotsForDate } from "@/lib/booking";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0" };

export async function GET(req: Request) {
  const url = new URL(req.url);
  const serviceId = url.searchParams.get("serviceId") ?? "";
  if (!serviceId) return NextResponse.json({ days: [], slots: [] });
  const session = await getSession();
  const staff = url.searchParams.get("staff") === "1" && session?.role === "ADMIN";
  const practitionerId = url.searchParams.get("practitionerId");
  const ignore = url.searchParams.get("ignore") || undefined;
  const date = url.searchParams.get("date");
  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    const slots = await slotsForDate({ serviceId, date, practitionerId, ignoreId: ignore, staff });
    return NextResponse.json({ slots: slots.map((slot) => ({ startMin: slot.startMin, endMin: slot.endMin })) }, { headers: NO_STORE });
  }
  const from = url.searchParams.get("from") ?? "";
  const to = url.searchParams.get("to") ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) return NextResponse.json({ days: [] });
  const days = await datesWithSlots({ serviceId, from, to, practitionerId, ignoreId: ignore, staff });
  return NextResponse.json({ days }, { headers: NO_STORE });
}
