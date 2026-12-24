import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { fail } from "@/lib/api";
import { cancelAppointment, createAppointment, rescheduleAppointment } from "@/lib/appointments";
import { requireAdmin, sameOrigin } from "@/lib/auth";
import { AppError } from "@/lib/booking";
import { saveBundle } from "@/lib/content";
import { prisma } from "@/lib/prisma";
import type { Locale } from "@/lib/i18n";

function revalidateAll() {
  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
  revalidatePath("/fr", "layout");
  revalidatePath("/nl", "layout");
  revalidatePath("/en", "layout");
}

function str(value: unknown, max = 500) {
  return String(value ?? "").trim().slice(0, max);
}

function num(value: unknown, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function slugify(value: string) {
  const slug = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return slug || "soin";
}

async function uniqueSlug(base: string, id?: string) {
  let slug = slugify(base);
  let i = 2;
  while (await prisma.service.findFirst({ where: { slug, ...(id ? { NOT: { id } } : {}) } })) {
    slug = `${slugify(base)}-${i}`;
    i += 1;
  }
  return slug;
}

export async function POST(req: Request) {
  try {
    if (!sameOrigin(req)) return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
    const session = await requireAdmin();
    if (!session) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const body = (await req.json()) as Record<string, unknown>;
    const action = String(body.action ?? "");

    if (action === "saveService") {
      const nameFr = str(body.nameFr, 120);
      if (!nameFr) throw new AppError("INVALID");
      const data = {
        slug: await uniqueSlug(str(body.slug, 80) || nameFr, str(body.id, 40) || undefined),
        nameFr,
        nameNl: str(body.nameNl, 120) || nameFr,
        nameEn: str(body.nameEn, 120) || nameFr,
        descriptionFr: str(body.descriptionFr, 2000),
        descriptionNl: str(body.descriptionNl, 2000),
        descriptionEn: str(body.descriptionEn, 2000),
        categoryFr: str(body.categoryFr, 160) || "Soin",
        categoryNl: str(body.categoryNl, 160) || "Behandeling",
        categoryEn: str(body.categoryEn, 160) || "Treatment",
        pointsFr: str(body.pointsFr, 2000),
        pointsNl: str(body.pointsNl, 2000),
        pointsEn: str(body.pointsEn, 2000),
        priceCents: Math.max(0, Math.round(num(body.price) * 100)),
        durationMin: Math.min(480, Math.max(10, Math.round(num(body.durationMin, 60)))),
        imageUrl: str(body.imageUrl, 400),
        active: body.active !== false,
        featured: body.featured === true,
        sortOrder: Math.round(num(body.sortOrder)),
      };
      const ids = Array.isArray(body.practitionerIds) ? body.practitionerIds.map((id) => String(id)) : [];
      const id = str(body.id, 40);
      const service = id
        ? await prisma.service.update({ where: { id }, data })
        : await prisma.service.create({ data });
      await prisma.practitionerService.deleteMany({ where: { serviceId: service.id } });
      if (ids.length) {
        await prisma.practitionerService.createMany({
          data: ids.map((practitionerId) => ({ practitionerId, serviceId: service.id })),
        });
      }
      revalidateAll();
      return NextResponse.json({ ok: true, id: service.id });
    }

    if (action === "deleteService") {
      const id = str(body.id, 40);
      const count = await prisma.appointment.count({ where: { serviceId: id } });
      if (count > 0) await prisma.service.update({ where: { id }, data: { active: false } });
      else await prisma.service.delete({ where: { id } });
      revalidateAll();
      return NextResponse.json({ ok: true });
    }

    if (action === "savePractitioner") {
      const name = str(body.name, 120);
      if (!name) throw new AppError("INVALID");
      const data = {
        name,
        titleFr: str(body.titleFr, 160),
        titleNl: str(body.titleNl, 160),
        titleEn: str(body.titleEn, 160),
        bioFr: str(body.bioFr, 2000),
        bioNl: str(body.bioNl, 2000),
        bioEn: str(body.bioEn, 2000),
        imageUrl: str(body.imageUrl, 400),
        active: body.active !== false,
        sortOrder: Math.round(num(body.sortOrder)),
      };
      const id = str(body.id, 40);
      const person = id
        ? await prisma.practitioner.update({ where: { id }, data })
        : await prisma.practitioner.create({ data });
      const serviceIds = Array.isArray(body.serviceIds) ? body.serviceIds.map((item) => String(item)) : [];
      await prisma.practitionerService.deleteMany({ where: { practitionerId: person.id } });
      if (serviceIds.length) {
        await prisma.practitionerService.createMany({
          data: serviceIds.map((serviceId) => ({ serviceId, practitionerId: person.id })),
        });
      }
      const hours = Array.isArray(body.hours) ? body.hours : [];
      await prisma.practitionerHour.deleteMany({ where: { practitionerId: person.id } });
      const rows = hours
        .map((hour) => hour as { weekday?: number; closed?: boolean; startMin?: number; endMin?: number })
        .filter((hour) => !hour.closed && Number(hour.endMin) > Number(hour.startMin))
        .map((hour) => ({
          practitionerId: person.id,
          weekday: Number(hour.weekday),
          startMin: Number(hour.startMin),
          endMin: Number(hour.endMin),
        }));
      if (rows.length) await prisma.practitionerHour.createMany({ data: rows });
      revalidateAll();
      return NextResponse.json({ ok: true, id: person.id });
    }

    if (action === "deletePractitioner") {
      const id = str(body.id, 40);
      const count = await prisma.appointment.count({ where: { practitionerId: id } });
      if (count > 0) await prisma.practitioner.update({ where: { id }, data: { active: false } });
      else await prisma.practitioner.delete({ where: { id } });
      revalidateAll();
      return NextResponse.json({ ok: true });
    }

    if (action === "saveHours") {
      const rows = Array.isArray(body.rows) ? body.rows : [];
      const openRows: { weekday: number; startMin: number; endMin: number }[] = [];
      for (const row of rows) {
        const item = row as { weekday?: number; closed?: boolean; startMin?: number; endMin?: number };
        const weekday = Number(item.weekday);
        if (weekday < 0 || weekday > 6) continue;
        const closed = Boolean(item.closed);
        const startMin = num(item.startMin, 600);
        const endMin = num(item.endMin, 1140);
        await prisma.openingHour.upsert({
          where: { weekday },
          update: { closed, startMin, endMin },
          create: { weekday, closed, startMin, endMin },
        });
        if (!closed && endMin > startMin) openRows.push({ weekday, startMin, endMin });
      }
      // When there is a single active practitioner, ensure her hours cover every open studio slot
      // so Horaires changes in the Admin Panel immediately apply on the live booking calendar.
      const activePracs = await prisma.practitioner.findMany({ where: { active: true }, include: { hours: true } });
      if (activePracs.length === 1) {
        const sole = activePracs[0];
        for (const r of openRows) {
          const existing = sole.hours.find((h) => h.weekday === r.weekday);
          if (!existing) {
            await prisma.practitionerHour.create({
              data: { practitionerId: sole.id, weekday: r.weekday, startMin: r.startMin, endMin: r.endMin },
            });
          } else if (existing.startMin > r.startMin || existing.endMin < r.endMin) {
            await prisma.practitionerHour.update({
              where: { id: existing.id },
              data: { startMin: Math.min(existing.startMin, r.startMin), endMin: Math.max(existing.endMin, r.endMin) },
            });
          }
        }
      }
      revalidateAll();
      return NextResponse.json({ ok: true });
    }

    if (action === "addClosedDay") {
      const date = str(body.date, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new AppError("INVALID");
      await prisma.closedDay.upsert({
        where: { date },
        update: { reason: str(body.reason, 160) },
        create: { date, reason: str(body.reason, 160) },
      });
      revalidateAll();
      return NextResponse.json({ ok: true });
    }

    if (action === "deleteClosedDay") {
      await prisma.closedDay.delete({ where: { id: str(body.id, 40) } });
      revalidateAll();
      return NextResponse.json({ ok: true });
    }

    if (action === "saveContent") {
      await saveBundle(body.content);
      revalidateAll();
      return NextResponse.json({ ok: true });
    }

    if (action === "markMessageRead") {
      await prisma.contactMessage.update({ where: { id: str(body.id, 40) }, data: { read: Boolean(body.read) } });
      revalidateAll();
      return NextResponse.json({ ok: true });
    }

    if (action === "deleteMessage") {
      await prisma.contactMessage.delete({ where: { id: str(body.id, 40) } });
      revalidateAll();
      return NextResponse.json({ ok: true });
    }

    if (action === "saveGallery") {
      const id = str(body.id, 40);
      const data = {
        url: str(body.url, 400),
        altFr: str(body.altFr, 180),
        altNl: str(body.altNl, 180),
        altEn: str(body.altEn, 180),
        sortOrder: Math.round(num(body.sortOrder)),
      };
      if (!data.url) throw new AppError("INVALID");
      const image = id
        ? await prisma.galleryImage.update({ where: { id }, data })
        : await prisma.galleryImage.create({ data });
      revalidateAll();
      return NextResponse.json({ ok: true, id: image.id });
    }

    if (action === "deleteGallery") {
      await prisma.galleryImage.delete({ where: { id: str(body.id, 40) } });
      revalidateAll();
      return NextResponse.json({ ok: true });
    }

    if (action === "markRead") {
      await prisma.notification.update({ where: { id: str(body.id, 40) }, data: { read: true } });
      revalidateAll();
      return NextResponse.json({ ok: true });
    }

    if (action === "markAllRead") {
      await prisma.notification.updateMany({ where: { read: false }, data: { read: true } });
      revalidateAll();
      return NextResponse.json({ ok: true });
    }

    if (action === "saveAppointment") {
      const locale: Locale = body.locale === "nl" || body.locale === "en" ? body.locale : "fr";
      const email = str(body.email, 200).toLowerCase();
      const payload = {
        serviceId: str(body.serviceId, 40),
        practitionerId: str(body.practitionerId, 40) || null,
        date: str(body.date, 10),
        startMin: Math.round(num(body.startMin)),
        name: str(body.name, 120),
        email,
        phone: str(body.phone, 40),
        notes: str(body.notes, 1000),
        locale,
      };
      if (!payload.serviceId || !payload.name || !payload.email.includes("@") || !/^\d{4}-\d{2}-\d{2}$/.test(payload.date)) {
        throw new AppError("INVALID");
      }
      const id = str(body.id, 40);
      const status = str(body.status, 20) || "CONFIRMED";
      if (!id) {
        const created = await createAppointment(
          { ...payload, customerId: null, practitionerId: payload.practitionerId },
          { staff: true },
        );
        if (status === "CANCELLED") await cancelAppointment(created.id, { staff: true });
        else if (status === "COMPLETED") await prisma.appointment.update({ where: { id: created.id }, data: { status } });
        revalidateAll();
      return NextResponse.json({ ok: true, id: created.id });
      }
      const current = await prisma.appointment.findUnique({ where: { id } });
      if (!current) throw new AppError("NOT_FOUND");
      const matched = await prisma.user.findUnique({ where: { email } });
      await prisma.appointment.update({
        where: { id },
        data: {
          customerName: payload.name,
          customerEmail: email,
          customerPhone: payload.phone,
          notes: payload.notes,
          locale,
          customerId: matched?.id ?? current.customerId,
        },
      });
      const moved =
        payload.date !== current.date ||
        payload.startMin !== current.startMin ||
        payload.serviceId !== current.serviceId ||
        (payload.practitionerId ?? null) !== (current.practitionerId ?? null);
      if (status === "CANCELLED") {
        if (current.status !== "CANCELLED") await cancelAppointment(id, { staff: true });
      } else if (moved && current.status === "CONFIRMED") {
        await rescheduleAppointment(id, {
          date: payload.date,
          startMin: payload.startMin,
          serviceId: payload.serviceId,
          practitionerId: payload.practitionerId,
          staff: true,
        });
        if (status === "COMPLETED") await prisma.appointment.update({ where: { id }, data: { status: "COMPLETED" } });
      } else if (status !== current.status && current.status !== "CANCELLED") {
        await prisma.appointment.update({ where: { id }, data: { status } });
      }
      revalidateAll();
      return NextResponse.json({ ok: true, id });
    }

    throw new AppError("INVALID");
  } catch (error) {
    return fail(error);
  }
}
