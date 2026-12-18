import { redirect } from "next/navigation";
import { AdminFrame } from "@/components/admin/AdminFrame";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();
  if (!session) redirect("/admin/login");
  const unread = await prisma.notification.count({ where: { read: false } });
  return <AdminFrame initialUnread={unread}>{children}</AdminFrame>;
}
