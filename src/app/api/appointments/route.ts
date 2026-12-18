import { NextResponse } from "next/server";
import { z } from "zod";
import { fail } from "@/lib/api";
import { createAppointment } from "@/lib/appointments";
import { getSession, sameOrigin } from "@/lib/auth";
import { AppError } from "@/lib/booking";

const schema = z.object({
  serviceId: z.string().min(1),
  practitionerId: z.string().nullable().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startMin: z.number().int().min(0).max(1440),
  name: z.string().min(2).max(120),
  email: z.string().email().max(200),
  phone: z.string().min(6).max(40),
  notes: z.string().max(1000).optional(),
  locale: z.enum(["fr", "nl", "en"]),
});

export async function POST(req: Request) {
  try {
    if (!sameOrigin(req)) return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
    const json = (await req.json()) as Record<string, unknown>;
    const parsed = schema.safeParse({
      ...json,
      name: String(json.name ?? "").trim(),
      email: String(json.email ?? "").trim(),
      phone: String(json.phone ?? "").trim(),
      notes: String(json.notes ?? "").trim(),
    });
    if (!parsed.success) throw new AppError("INVALID");
    const session = await getSession();
    const appointment = await createAppointment({
      ...parsed.data,
      notes: parsed.data.notes ?? "",
      practitionerId: parsed.data.practitionerId ?? null,
      customerId: session?.role === "CUSTOMER" ? session.uid : null,
    });
    return NextResponse.json({ token: appointment.manageToken, id: appointment.id });
  } catch (error) {
    return fail(error);
  }
}
