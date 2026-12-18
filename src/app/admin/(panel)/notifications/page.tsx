import Link from "next/link";
import { MarkRead } from "@/components/admin/MarkRead";
import { prisma } from "@/lib/prisma";

export default async function NotificationsPage() {
  const [notes, emails] = await Promise.all([
    prisma.notification.findMany({ orderBy: { createdAt: "desc" }, take: 40 }),
    prisma.emailLog.findMany({ orderBy: { createdAt: "desc" }, take: 30 }),
  ]);
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Studio</p>
          <h1 className="mt-2 font-serif text-5xl">Notifications</h1>
        </div>
        <MarkRead all />
      </div>
      <ul className="mt-8 divide-y divide-line border-y border-line">
        {notes.length === 0 ? <li className="py-6 text-mute">Aucune notification.</li> : null}
        {notes.map((note) => (
          <li key={note.id} className="flex flex-wrap items-start justify-between gap-4 py-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-mute">
                {note.read ? "Lue" : "Nouvelle"} · {note.createdAt.toISOString().slice(0, 16).replace("T", " ")}
              </p>
              <p className="mt-1 font-serif text-2xl">{note.title}</p>
              <p className="text-sm text-mute">{note.body}</p>
              {note.appointmentId ? (
                <Link href={`/admin/appointments/${note.appointmentId}`} className="mt-2 inline-block text-sm underline">
                  Ouvrir le rendez-vous
                </Link>
              ) : null}
            </div>
            {!note.read ? <MarkRead id={note.id} /> : null}
          </li>
        ))}
      </ul>
      <h2 className="mt-14 font-serif text-3xl">Journal des e-mails</h2>
      <p className="mt-2 max-w-xl text-sm text-mute">
        Sans clé Resend, les messages sont conservés ici au lieu d’être envoyés. Avec une clé, le statut passe à SENT.
      </p>
      <ul className="mt-6 divide-y divide-line border-y border-line">
        {emails.length === 0 ? <li className="py-6 text-mute">Aucun e-mail pour le moment.</li> : null}
        {emails.map((email) => (
          <li key={email.id} className="py-4">
            <p className="text-[11px] uppercase tracking-[0.16em] text-mute">
              {email.status} · {email.kind} · {email.to}
            </p>
            <p className="mt-1 font-serif text-2xl">{email.subject}</p>
            <p className="mt-2 whitespace-pre-line text-sm text-mute">{email.preview}</p>
            {email.detail ? <p className="mt-2 text-xs text-mute">{email.detail}</p> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
