import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const [unread, latest] = await Promise.all([
    prisma.notification.count({ where: { read: false } }),
    prisma.notification.findMany({ where: { read: false }, orderBy: { createdAt: "desc" }, take: 8 }),
  ]);
  return NextResponse.json({
    unread,
    unreadIds: latest.map((item) => item.id),
    latest: latest[0] ? { id: latest[0].id, title: latest[0].title, body: latest[0].body } : null,
  });
}
