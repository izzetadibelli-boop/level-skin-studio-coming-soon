import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function CustomersPage() {
  const users = await prisma.user.findMany({
    where: { role: "CUSTOMER" },
    include: { _count: { select: { appointments: true } } },
    orderBy: { createdAt: "desc" },
  });
  const guests = await prisma.appointment.findMany({
    where: { customerId: null },
    distinct: ["customerEmail"],
    orderBy: { createdAt: "desc" },
  });
  return (
    <div>
      <p className="eyebrow">Clients</p>
      <h1 className="mt-2 font-serif text-5xl">Clientèle</h1>
      <ul className="mt-8 divide-y divide-line border-y border-line">
        {users.map((user) => (
          <li key={user.id}>
            <Link href={`/admin/customers/${user.id}`} className="flex min-h-11 flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
              <span className="min-w-0">
                <span className="block font-serif text-2xl">{user.name}</span>
                <span className="block break-all text-sm text-mute">
                  {user.email} · {user.phone}
                </span>
              </span>
              <span className="text-sm">{user._count.appointments}</span>
            </Link>
          </li>
        ))}
      </ul>
      {guests.length > 0 ? (
        <>
          <h2 className="mt-12 font-serif text-3xl">Sans compte</h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {guests.map((guest) => (
              <li key={guest.customerEmail} className="py-4">
                <span className="font-serif text-2xl">{guest.customerName}</span>
                <span className="mt-1 block break-all text-sm text-mute">
                  {guest.customerEmail} · {guest.customerPhone}
                </span>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}
