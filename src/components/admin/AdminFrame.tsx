"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Logo } from "@/components/Logo";

const links = [
  ["/admin", "Tableau de bord"],
  ["/admin/calendar", "Calendrier"],
  ["/admin/appointments", "Rendez-vous"],
  ["/admin/services", "Soins"],
  ["/admin/staff", "Équipe"],
  ["/admin/hours", "Horaires"],
  ["/admin/closures", "Fermetures & indisponibilités"],
  ["/admin/customers", "Clients"],
  ["/admin/messages", "Messages"],
  ["/admin/notifications", "Notifications"],
  ["/admin/content", "Contenus"],
  ["/admin/gallery", "Galerie"],
];

function chime() {
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();
  const now = ctx.currentTime;
  [784, 1046].forEach((freq, index) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    const start = now + index * 0.12;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.045, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.38);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.4);
  });
}

export function AdminFrame({ children, initialUnread }: { children: ReactNode; initialUnread: number }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(initialUnread);
  const [toast, setToast] = useState<string | null>(null);
  const seen = useRef<Set<string> | null>(null);
  const armed = useRef(false);

  useEffect(() => {
    const arm = () => {
      armed.current = true;
    };
    window.addEventListener("pointerdown", arm);
    return () => window.removeEventListener("pointerdown", arm);
  }, []);

  useEffect(() => {
    let stop = false;
    async function poll() {
      const res = await fetch("/api/admin/notifications");
      if (!res.ok || stop) return;
      const data = (await res.json()) as { unread: number; unreadIds: string[]; latest: { title: string; body: string } | null };
      const ids = new Set(data.unreadIds);
      if (seen.current) {
        const fresh = [...ids].filter((id) => !seen.current?.has(id));
        if (fresh.length > 0) {
          if (armed.current) chime();
          setToast(data.latest ? `${data.latest.title} — ${data.latest.body}` : "Nouvelle notification");
          router.refresh();
        }
      }
      seen.current = ids;
      setUnread(data.unread);
    }
    void poll();
    const timer = window.setInterval(() => void poll(), 4000);
    return () => {
      stop = true;
      window.clearInterval(timer);
    };
  }, [router]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 6000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const nav = (
    <nav className="flex flex-1 flex-col gap-1 px-3 pb-6">
      {links.map(([href, label]) => {
        const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            className={`flex min-h-11 items-center justify-between px-3 py-2 text-[13px] ${active ? "bg-ink text-paper" : "hover:bg-deep"}`}
          >
            <span>{label}</span>
            {href === "/admin/notifications" && unread > 0 ? (
              <span className={`min-w-5 px-1 text-center text-[11px] ${active ? "bg-paper text-ink" : "bg-ink text-paper"}`}>{unread}</span>
            ) : null}
          </Link>
        );
      })}
      <Link href="/fr" className="mt-4 inline-flex min-h-11 items-center px-3 text-[13px] text-mute hover:text-ink" onClick={() => setOpen(false)}>
        Voir le site
      </Link>
      <form action="/api/auth/logout" method="post" className="px-3">
        <input type="hidden" name="next" value="/admin/login" />
        <button type="submit" className="inline-flex min-h-11 items-center text-[13px] text-mute hover:text-ink">
          Se déconnecter
        </button>
      </form>
    </nav>
  );

  return (
    <div className="min-h-screen bg-paper text-ink">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-cream lg:flex">
        <Link href="/admin" className="px-3 pt-2">
          <Logo className="h-40 w-40" />
        </Link>
        {nav}
      </aside>
      {open ? (
        <div className="fixed inset-0 z-40 bg-paper lg:hidden">
          <div className="flex items-center justify-between px-4">
            <Logo className="h-32 w-32" />
            <button type="button" onClick={() => setOpen(false)} className="inline-flex h-11 items-center px-3 text-[11px] uppercase tracking-[0.18em]">
              Fermer
            </button>
          </div>
          {nav}
        </div>
      ) : null}
      <div className="min-w-0 lg:pl-64">
        <div className="flex items-center justify-between border-b border-line px-3 py-2 lg:hidden">
          <button type="button" onClick={() => setOpen(true)} className="inline-flex h-11 items-center px-2 text-[11px] uppercase tracking-[0.18em]">
            Menu
          </button>
          <Link href="/admin/notifications" className="inline-flex h-11 items-center px-2 text-[11px] uppercase tracking-[0.18em]">
            Alertes {unread > 0 ? `(${unread})` : ""}
          </Link>
        </div>
        <div className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-8">{children}</div>
      </div>
      {toast ? (
        <Link href="/admin/notifications" className="fixed bottom-4 left-4 right-4 z-50 border border-line bg-cream p-4 shadow-sm sm:left-auto sm:max-w-sm" onClick={() => setToast(null)}>
          <p className="text-[11px] uppercase tracking-[0.18em]">Notification</p>
          <p className="mt-2 text-sm">{toast}</p>
        </Link>
      ) : null}
    </div>
  );
}
