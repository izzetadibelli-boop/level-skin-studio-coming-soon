import { NextResponse } from "next/server";
import { fail } from "@/lib/api";
import { cancelAppointment, ownedAppointment, rescheduleAppointment } from "@/lib/appointments";
import { getSession, sameOrigin } from "@/lib/auth";
import { AppError } from "@/lib/booking";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    if (!sameOrigin(req)) return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
    const body = (await req.json()) as { action?: string; token?: string; id?: string; date?: string; startMin?: number };
    const session = await getSession();
    const user = session ? await prisma.user.findUnique({ where: { id: session.uid } }) : null;
    const appointment = await ownedAppointment({
      token: body.token,
      id: body.id,
      userId: user?.id,
      email: user?.email,
    });
    if (!appointment) throw new AppError("NOT_FOUND");
    if (body.action === "cancel") {
      await cancelAppointment(appointment.id);
      return NextResponse.json({ ok: true });
    }
    if (body.action === "reschedule") {
      if (!body.date || typeof body.startMin !== "number") throw new AppError("INVALID");
      await rescheduleAppointment(appointment.id, { date: body.date, startMin: body.startMin });
      return NextResponse.json({ ok: true });
    }
    throw new AppError("INVALID");
  } catch (error) {
    return fail(error);
  }
}
