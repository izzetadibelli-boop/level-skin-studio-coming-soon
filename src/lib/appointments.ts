import type { Prisma } from "@prisma/client";
import { blockOverlap } from "./blocked-slots";
import { randomBytes } from "crypto";
import { AppError, orderHolders, slotsForDate } from "./booking";
import { getSettings } from "./content";
import { notifyAppointment } from "./notify";
import { prisma } from "./prisma";
import { canModify } from "./time";
import type { Locale } from "./i18n";

const include = { service: true, practitioner: true } as const;

export type BookingInput = {
  serviceId: string;
  practitionerId: string | null;
  date: string;
  startMin: number;
  name: string;
  email: string;
  phone: string;
  notes: string;
  locale: Locale;
  customerId: string | null;
};

async function assertNotBlocked(input: { serviceId: string; date: string; startMin: number; locale?: string }) {
  const blocks = await prisma.blockedSlot.findMany({ where: { date: input.date } });
  if (!blocks.length) return;
  const service = await prisma.service.findUnique({ where: { id: input.serviceId }, select: { durationMin: true } });
  if (!service) return;
  if (blocks.some((block) => blockOverlap(input.startMin, input.startMin + service.durationMin, block))) {
    const locale = input.locale === "nl" || input.locale === "en" ? input.locale : "fr";
    throw new AppError("SLOT_BLOCKED", locale);
  }
}

async function checkTransactionBlock(
  tx: Prisma.TransactionClient, date: string, startMin: number, endMin: number, locale: string,
) {
  const block = await tx.blockedSlot.findFirst({
    where: { date, startMin: { lt: endMin }, endMin: { gt: startMin } },
    select: { id: true },
  });
  if (block) throw new AppError("SLOT_BLOCKED", locale === "nl" || locale === "en" ? locale : "fr");
}

async function place(input: BookingInput, staff: boolean | undefined, ignoreId?: string) {
  const email = input.email.trim().toLowerCase();
  await assertNotBlocked(input);
  const slots = await slotsForDate({
    serviceId: input.serviceId,
    date: input.date,
    practitionerId: input.practitionerId,
    ignoreId,
    staff,
  });
  const slot = slots.find((item) => item.startMin === input.startMin);
  if (!slot) throw new AppError("SLOT_TAKEN");
  const dayAppts = await prisma.appointment.findMany({
    where: {
      date: input.date,
      status: { not: "CANCELLED" },
      ...(ignoreId ? { NOT: { id: ignoreId } } : {}),
    },
    select: { practitionerId: true, date: true, startMin: true, endMin: true },
  });
  const ordered = orderHolders(slot, dayAppts, input.date);
  if (input.practitionerId && input.practitionerId !== "any") {
    const preferred = ordered.filter((id) => id === input.practitionerId);
    if (preferred.length === 0) throw new AppError("SLOT_TAKEN");
    return { slot, email, holders: preferred };
  }
  return { slot, email, holders: ordered };
}

export async function createAppointment(input: BookingInput, opts: { staff?: boolean } = {}) {
  const email = input.email.trim().toLowerCase();
  if (!opts.staff) {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const count = await prisma.appointment.count({ where: { customerEmail: email, createdAt: { gte: since } } });
    if (count >= 6) throw new AppError("RATE");
  }
  const plan = await place(input, opts.staff);
  for (const holder of plan.holders) {
    try {
      const created = await prisma.$transaction(async (tx) => {
        const conflict = await tx.appointment.findFirst({
          where: {
            status: { not: "CANCELLED" },
            date: input.date,
            startMin: { lt: plan.slot.endMin },
            endMin: { gt: plan.slot.startMin },
            ...(holder ? { OR: [{ practitionerId: holder }, { practitionerId: null }] } : {}),
          },
        });
        if (conflict) throw new AppError("SLOT_TAKEN");
        await checkTransactionBlock(tx, input.date, plan.slot.startMin, plan.slot.endMin, input.locale);
        let customerId = input.customerId;
        if (!customerId) {
          const user = await tx.user.findUnique({ where: { email: plan.email } });
          if (user) customerId = user.id;
        }
        return tx.appointment.create({
          data: {
            serviceId: input.serviceId,
            practitionerId: holder,
            customerId,
            customerName: input.name.trim(),
            customerEmail: plan.email,
            customerPhone: input.phone.trim(),
            date: input.date,
            startMin: plan.slot.startMin,
            endMin: plan.slot.endMin,
            notes: input.notes.trim(),
            locale: input.locale,
            manageToken: randomBytes(24).toString("hex"),
            status: "CONFIRMED",
          },
          include,
        });
      });
      await notifyAppointment(created, "booking").catch((error) => console.error("notify", error));
      return created;
    } catch (error) {
      if (error instanceof AppError && error.code === "SLOT_TAKEN") continue;
      throw error;
    }
  }
  throw new AppError("SLOT_TAKEN");
}

export async function rescheduleAppointment(
  id: string,
  input: { date: string; startMin: number; staff?: boolean; serviceId?: string; practitionerId?: string | null },
) {
  const current = await prisma.appointment.findUnique({ where: { id }, include });
  if (!current || current.status !== "CONFIRMED") throw new AppError("NOT_FOUND");
  if (!input.staff) {
    const settings = await getSettings();
    if (!canModify(current.date, current.startMin, settings.cancellationHours)) throw new AppError("POLICY");
  }
  const plan = await place(
    {
      serviceId: input.serviceId ?? current.serviceId,
      practitionerId: input.practitionerId === undefined ? current.practitionerId : input.practitionerId,
      date: input.date,
      startMin: input.startMin,
      name: current.customerName,
      email: current.customerEmail,
      phone: current.customerPhone,
      notes: current.notes,
      locale: current.locale === "nl" || current.locale === "en" ? current.locale : "fr",
      customerId: current.customerId,
    },
    input.staff,
    id,
  );
  const holder =
    current.practitionerId && plan.holders.includes(current.practitionerId) ? current.practitionerId : plan.holders[0];
  const updated = await prisma.$transaction(async (tx) => {
    const conflict = await tx.appointment.findFirst({
      where: {
        id: { not: id },
        status: { not: "CANCELLED" },
        date: input.date,
        startMin: { lt: plan.slot.endMin },
        endMin: { gt: plan.slot.startMin },
        ...(holder ? { OR: [{ practitionerId: holder }, { practitionerId: null }] } : {}),
      },
    });
    if (conflict) throw new AppError("SLOT_TAKEN");
    await checkTransactionBlock(tx, input.date, plan.slot.startMin, plan.slot.endMin, current.locale);
    return tx.appointment.update({
      where: { id },
      data: {
        serviceId: input.serviceId ?? current.serviceId,
        date: input.date,
        startMin: plan.slot.startMin,
        endMin: plan.slot.endMin,
        practitionerId: holder,
        reminderSentAt: null,
      },
      include,
    });
  });
  await notifyAppointment(updated, "reschedule", `${updated.date}-${updated.startMin}`).catch((error) =>
    console.error("notify", error),
  );
  return updated;
}

export async function cancelAppointment(id: string, opts: { staff?: boolean } = {}) {
  const current = await prisma.appointment.findUnique({ where: { id }, include });
  if (!current) throw new AppError("NOT_FOUND");
  if (current.status === "CANCELLED") return current;
  if (current.status !== "CONFIRMED") throw new AppError("POLICY");
  if (!opts.staff) {
    const settings = await getSettings();
    if (!canModify(current.date, current.startMin, settings.cancellationHours)) throw new AppError("POLICY");
  }
  const updated = await prisma.appointment.update({
    where: { id },
    data: { status: "CANCELLED" },
    include,
  });
  await notifyAppointment(updated, "cancellation", "once").catch((error) => console.error("notify", error));
  return updated;
}

export async function ownedAppointment(opts: { token?: string; id?: string; userId?: string; email?: string }) {
  if (opts.token) {
    return prisma.appointment.findUnique({ where: { manageToken: opts.token }, include });
  }
  if (!opts.id || !opts.userId) return null;
  const appointment = await prisma.appointment.findUnique({ where: { id: opts.id }, include });
  if (!appointment) return null;
  if (appointment.customerId === opts.userId) return appointment;
  if (opts.email && appointment.customerEmail.toLowerCase() === opts.email.toLowerCase()) return appointment;
  return null;
}
