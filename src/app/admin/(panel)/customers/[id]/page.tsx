import Link from "next/link";
import { notFound } from "next/navigation";
import { formatTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export default async function CustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await prisma.user.findUnique({
    where: { id },
    include: { appointments: { include: { service: true, practitioner: true }, orderBy: [{ date: "desc" }, { startMin: "desc" }] } },
  });
  if (!user) notFound();
  return (
    <div>
      <p className="eyebrow">Client</p>
      <h1 className="mt-2 font-serif text-5xl">{user.name}</h1>
      <p className="mt-3 text-mute">
        {user.email} · {user.phone || "—"} · {user.locale.toUpperCase()}
      </p>
      <ul className="mt-8 divide-y divide-line border-y border-line">
        {user.appointments.map((row) => (
          <li key={row.id}>
            <Link href={`/admin/appointments/${row.id}`} className="flex flex-wrap justify-between gap-3 py-4">
              <span>
                {row.date} · {formatTime(row.startMin)} · {row.service.nameFr}
                <span className="block text-sm text-mute">{row.practitioner?.name ?? "Studio"}</span>
              </span>
              <span className="text-sm">{row.status}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
