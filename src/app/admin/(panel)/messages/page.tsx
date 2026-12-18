import { MessagesManager } from "@/components/admin/MessagesManager";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  const rows = await prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  const initial = rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
  return (
    <div>
      <p className="eyebrow">Boîte de réception</p>
      <h1 className="mt-2 font-serif text-4xl sm:text-5xl">Messages de contact</h1>
      <p className="mt-2 text-sm text-mute">Tous les messages envoyés depuis la page Contact du site.</p>
      <MessagesManager initial={initial} />
    </div>
  );
}
