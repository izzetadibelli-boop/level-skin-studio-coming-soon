import Link from "next/link";
import { ComingSoonAdmin } from "@/components/admin/ComingSoonAdmin";
import { getContent } from "@/lib/content";
import { formatDateLong, formatPrice, formatTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { addDays, brusselsNow, monthEnd } from "@/lib/time";

export default async function DashboardPage() {
  const now = brusselsNow();
  const today = now.date;
  const weekEnd = addDays(today, 7);
  const end = monthEnd(today);
  const start = `${today.slice(0, 7)}-01`;
  const [todayRows, upcoming, monthRows, customers, unread, content, gallery] = await Promise.all([
    prisma.appointment.findMany({
      where: { date: today, status: { not: "CANCELLED" } },
      include: { service: true, practitioner: true },
      orderBy: { startMin: "asc" },
    }),
    prisma.appointment.count({ where: { status: "CONFIRMED", date: { gte: today, lte: weekEnd } } }),
    prisma.appointment.findMany({
      where: { date: { gte: start, lte: end }, status: { not: "CANCELLED" } },
      include: { service: true },
    }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.notification.count({ where: { read: false } }),
    getContent(),
    prisma.galleryImage.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  const revenue = monthRows.reduce((sum, row) => sum + row.service.priceCents, 0);
  const cancelled = await prisma.appointment.count({
    where: { status: "CANCELLED", date: { gte: start, lte: end } },
  });
  const cards = [
    ["Aujourd'hui", String(todayRows.length)],
    ["7 prochains jours", String(upcoming)],
    ["Chiffre du mois", formatPrice(revenue, "fr")],
    ["Annulations du mois", String(cancelled)],
    ["Clients", String(customers)],
    ["Non lues", String(unread)],
  ];
  return (
    <div>
      <p className="eyebrow">Studio</p>
      <h1 className="mt-2 font-serif text-5xl">Aujourd’hui</h1>
      <p className="mt-2 text-mute">{formatDateLong(today, "fr")}</p>
      <ComingSoonAdmin initial={content} gallery={gallery.map((image) => ({ url: image.url, alt: image.altFr }))} />
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([label, value]) => (
          <div key={label} className="border border-line bg-cream p-5">
            <p className="eyebrow">{label}</p>
            <p className="mt-3 font-sans text-4xl font-normal tracking-tight">{value}</p>
          </div>
        ))}
      </div>
      <div className="mt-10 flex items-center justify-between">
        <h2 className="font-serif text-3xl">Rendez-vous du jour</h2>
        <Link href="/admin/appointments/new" className="btn">
          Nouveau
        </Link>
      </div>
      <ul className="mt-4 divide-y divide-line border-y border-line">
        {todayRows.length === 0 ? <li className="py-6 text-mute">Aucun rendez-vous aujourd’hui.</li> : null}
        {todayRows.map((row) => (
          <li key={row.id}>
            <Link href={`/admin/appointments/${row.id}`} className="grid min-w-0 gap-2 py-4 sm:grid-cols-[90px_minmax(0,1fr)_auto] sm:items-center">
              <span>{formatTime(row.startMin)}</span>
              <span>
                <span className="block font-serif text-2xl">{row.customerName}</span>
                <span className="text-sm text-mute">
                  {row.service.nameFr} · {row.practitioner?.name ?? "Studio"}
                </span>
              </span>
              <span className="text-sm uppercase tracking-[0.14em]">{row.status === "COMPLETED" ? "Terminé" : "Confirmé"}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
