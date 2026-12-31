import { redirect } from "next/navigation";
import Link from "next/link";
import { BlocksAdmin, type AdminBlock } from "@/components/admin/BlocksAdmin";
import { requireAdmin } from "@/lib/auth";
import { blockOverlap } from "@/lib/blocked-slots";
import { prisma } from "@/lib/prisma";
import { brusselsToday } from "@/lib/time";

export const dynamic = "force-dynamic";

export default async function ClosuresPage() {
  if (!(await requireAdmin())) redirect("/admin/login");
  const today = brusselsToday();
  let content: React.ReactNode;
  try {
    const [blocks, legacy] = await Promise.all([
      prisma.blockedSlot.findMany({ orderBy: [{ date: "asc" }, { startMin: "asc" }, { createdAt: "asc" }] }),
      prisma.closedDay.findMany({ orderBy: { date: "asc" } }),
    ]);
    const upcomingDates = [...new Set([
      ...blocks.filter((b) => b.date >= today).map((b) => b.date),
      ...legacy.filter((b) => b.date >= today).map((b) => b.date),
    ])];
    const appointments = upcomingDates.length ? await prisma.appointment.findMany({
      where: { date: { in: upcomingDates }, status: "CONFIRMED" },
      select: { date: true, startMin: true, endMin: true },
    }) : [];
    const byDate = new Map<string, typeof appointments>();
    for (const a of appointments) {
      const list = byDate.get(a.date) ?? [];
      list.push(a);
      byDate.set(a.date, list);
    }
    const items: AdminBlock[] = [
      ...blocks.map((b) => ({ id: b.id, date: b.date, startMin: b.startMin, endMin: b.endMin, note: b.note, legacy: false })),
      ...legacy.map((b) => ({ id: b.id, date: b.date, startMin: 0, endMin: 1440, note: b.reason || null, legacy: true })),
    ].map((b) => ({
      ...b,
      conflicts: (byDate.get(b.date) ?? []).filter((a) => blockOverlap(a.startMin, a.endMin, b)).length,
    })).sort((a, b) => a.date.localeCompare(b.date) || a.startMin - b.startMin);
    content = <BlocksAdmin initial={items} today={today} />;
  } catch (err) {
    console.error("closures page", err);
    content = (
      <div role="alert" className="mt-6 border border-red-300 bg-red-50 p-4 text-sm text-red-800">
        Impossible de charger les fermetures.{" "}
        <Link href="/admin/closures" className="underline">Réessayer</Link>
      </div>
    );
  }
  return (
    <div className="min-w-0">
      <p className="eyebrow">Studio</p>
      <h1 className="mt-2 break-words font-serif text-3xl sm:text-5xl">Fermetures &amp; indisponibilités</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mute">
        Fermez une journée entière ou seulement certaines heures (heure de Bruxelles). Les rendez-vous déjà confirmés sont conservés.
      </p>
      {content}
    </div>
  );
}
