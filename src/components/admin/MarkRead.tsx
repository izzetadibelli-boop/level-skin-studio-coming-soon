"use client";

import { useRouter } from "next/navigation";
import { postAdmin } from "@/components/admin/client";

export function MarkRead({ id, all }: { id?: string; all?: boolean }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className="text-[11px] uppercase tracking-[0.16em]"
      onClick={async () => {
        await postAdmin(all ? { action: "markAllRead" } : { action: "markRead", id });
        router.refresh();
      }}
    >
      {all ? "Tout marquer comme lu" : "Marquer lu"}
    </button>
  );
}
