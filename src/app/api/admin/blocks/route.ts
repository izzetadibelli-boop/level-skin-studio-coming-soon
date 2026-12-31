import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin, sameOrigin } from "@/lib/auth";
import { blockOverlap, validDate } from "@/lib/blocked-slots";
import { prisma } from "@/lib/prisma";
import { addDays, brusselsToday } from "@/lib/time";

export const dynamic = "force-dynamic";

function revalidateAll() {
  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
  revalidatePath("/fr", "layout");
  revalidatePath("/nl", "layout");
  revalidatePath("/en", "layout");
}

function error(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

async function guard(req: Request, mutation = false) {
  if (mutation && !sameOrigin(req)) return error("Requête refusée.", 403);
  if (!(await requireAdmin())) return error("Session expirée. Reconnectez-vous.", 401);
  return null;
}

export async function GET(req: Request) {
  try {
    const denied = await guard(req);
    if (denied) return denied;
    const blocks = await prisma.blockedSlot.findMany({ orderBy: [{ date: "asc" }, { startMin: "asc" }, { createdAt: "asc" }] });
    return NextResponse.json({ blocks }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("list blocked slots", err);
    return error("Impossible de charger les fermetures.", 500);
  }
}

export async function POST(req: Request) {
  try {
    const denied = await guard(req, true);
    if (denied) return denied;
    let body: Record<string, unknown>;
    try {
      const parsed: unknown = await req.json();
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return error("Informations invalides.");
      body = parsed as Record<string, unknown>;
    } catch {
      return error("Informations invalides.");
    }
    const date = body.date;
    const endDate = body.endDate === undefined || body.endDate === null || body.endDate === "" ? date : body.endDate;
    if (!validDate(date) || !validDate(endDate)) return error("Choisissez une date valide.");
    if (date < brusselsToday()) return error("La date de début ne peut pas être dans le passé.");
    if (endDate < date) return error("La date de fin doit être identique ou postérieure à la date de début.");
    const count = Math.round((Date.parse(endDate + "T00:00:00Z") - Date.parse(date + "T00:00:00Z")) / 86400000) + 1;
    if (count > 366) return error("Choisissez une période de 366 jours maximum.");
    if (typeof body.allDay !== "boolean") return error("Choisissez le type de fermeture.");
    const startMin = body.allDay ? 0 : body.startMin;
    const endMin = body.allDay ? 1440 : body.endMin;
    if (
      typeof startMin !== "number" || typeof endMin !== "number" ||
      !Number.isInteger(startMin) || !Number.isInteger(endMin) ||
      startMin < 0 || endMin > 1440 || startMin >= endMin ||
      startMin % 60 !== 0 || endMin % 60 !== 0
    ) return error("Choisissez des heures valides : l'heure de fin doit être après l'heure de début.");
    if (body.note != null && typeof body.note !== "string") return error("Motif invalide.");
    const note = typeof body.note === "string" ? body.note.trim() || null : null;
    if (note && note.length > 200) return error("Le motif est limité à 200 caractères.");

    const dates = Array.from({ length: count }, (_, i) => addDays(date, i));
    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.blockedSlot.findMany({ where: { date: { gte: date, lte: endDate }, startMin, endMin } });
      const duplicates = new Set(existing.map((b) => b.date));
      const rows = dates.filter((day) => !duplicates.has(day)).map((day) => ({ id: randomUUID(), date: day, startMin, endMin, note }));
      if (rows.length) await tx.blockedSlot.createMany({ data: rows });
      const ids = rows.map((row) => row.id);
      const appointments = await tx.appointment.findMany({
        where: { date: { gte: date, lte: endDate }, status: "CONFIRMED" },
        select: { startMin: true, endMin: true },
      });
      return { ids, conflicts: appointments.filter((a) => blockOverlap(a.startMin, a.endMin, { startMin, endMin })).length };
    }, { timeout: 30000 });
    revalidateAll();
    if (result.ids.length === 0) return error("Cette fermeture existe déjà.", 409);
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error("create blocked slots", err);
    return error("Enregistrement impossible. Actualisez la page et réessayez.", 500);
  }
}

export async function DELETE(req: Request) {
  try {
    const denied = await guard(req, true);
    if (denied) return denied;
    const id = new URL(req.url).searchParams.get("id");
    if (!id || id.length > 100) return error("Fermeture invalide.");
    const deleted = await prisma.blockedSlot.deleteMany({ where: { id } });
    revalidateAll();
    if (!deleted.count) return error("Cette fermeture n'existe plus. Actualisez la page.", 404);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("delete blocked slots", err);
    return error("Suppression impossible. Réessayez.", 500);
  }
}
