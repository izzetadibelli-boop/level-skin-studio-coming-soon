import Link from "next/link";
import { WeekCalendar } from "@/components/admin/WeekCalendar";
import { formatTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { addDays, brusselsToday, mondayOf } from "@/lib/time";

export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ week?: string }> }) {
  const query = await searchParams;
  const requested = query.week && /^\d{4}-\d{2}-\d{2}$/.test(query.week) ? query.week : brusselsToday();
  const weekStart = mondayOf(requested);
  const weekEnd = addDays(weekStart, 6);
  const rows = await prisma.appointment.findMany({
    where: { date: { gte: weekStart, lte: weekEnd } },
    include: { service: true },
    orderBy: [{ date: "asc" }, { startMin: "asc" }],
  });
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Semaine</p>
          <h1 className="mt-2 font-serif text-5xl">Calendrier</h1>
        </div>
        <div className="grid w-full grid-cols-1 gap-2 sm:flex sm:w-auto">
          <Link className="btn-ghost btn" href={`/admin/calendar?week=${addDays(weekStart, -7)}`}>
            Précédente
          </Link>
          <Link className="btn-ghost btn" href={`/admin/calendar?week=${brusselsToday()}`}>
            Cette semaine
          </Link>
          <Link className="btn-ghost btn" href={`/admin/calendar?week=${addDays(weekStart, 7)}`}>
            Suivante
          </Link>
        </div>
      </div>
      <div className="mt-8">
        <WeekCalendar
          weekStart={weekStart}
          appointments={rows.map((row) => ({
            id: row.id,
            date: row.date,
            startMin: row.startMin,
            endMin: row.endMin,
            status: row.status,
            customerName: row.customerName,
            serviceName: row.service.nameFr,
          }))}
        />
      </div>
      <ul className="mt-8 divide-y divide-line border-y border-line">
        {rows.map((row) => (
          <li key={row.id} className="flex flex-wrap justify-between gap-3 py-3 text-sm">
            <Link href={`/admin/appointments/${row.id}`} className="hover:underline">
              {row.date} · {formatTime(row.startMin)} · {row.customerName} · {row.service.nameFr}
            </Link>
            <span className="text-mute">{row.status}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
