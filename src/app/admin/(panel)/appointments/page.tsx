import Link from "next/link";
import { formatTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { brusselsToday } from "@/lib/time";

export default async function AppointmentsPage() {
  const today = brusselsToday();
  const rows = await prisma.appointment.findMany({
    where: { date: { gte: today } },
    include: { service: true, practitioner: true },
    orderBy: [{ date: "asc" }, { startMin: "asc" }],
    take: 80,
  });
  return (
    <div>
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Agenda</p>
          <h1 className="mt-2 font-serif text-5xl">Rendez-vous</h1>
        </div>
        <Link href="/admin/appointments/new" className="btn">
          Nouveau
        </Link>
      </div>
      <ul className="mt-8 divide-y divide-line border-y border-line">
        {rows.map((row) => (
          <li key={row.id}>
            <Link href={`/admin/appointments/${row.id}`} className="grid min-w-0 gap-1 py-4 md:grid-cols-[140px_minmax(0,1fr)_auto] md:items-center">
              <span className="text-sm">
                {row.date}
                <br />
                {formatTime(row.startMin)}
              </span>
              <span>
                <span className="block font-serif text-2xl">{row.customerName}</span>
                <span className="block break-all text-sm text-mute">
                  {row.service.nameFr} · {row.practitioner?.name ?? "Studio"} · {row.customerEmail}
                </span>
              </span>
              <span className="text-[11px] uppercase tracking-[0.14em]">{row.status}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
