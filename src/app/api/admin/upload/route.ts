import { NextResponse } from "next/server";
import { requireAdmin, sameOrigin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const allowed = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "INVALID" }, { status: 400 });
  if (!allowed.has(file.type)) return NextResponse.json({ error: "INVALID" }, { status: 400 });
  if (file.size > 5_000_000) return NextResponse.json({ error: "INVALID" }, { status: 400 });
  const buf = Buffer.from(await file.arrayBuffer());
  const asset = await prisma.mediaAsset.create({
    data: {
      mimeType: file.type,
      filename: file.name.slice(0, 120),
      data: buf,
      size: buf.length,
    },
  });
  return NextResponse.json({ url: "/api/media/" + asset.id });
}
