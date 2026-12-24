import { prisma } from "./prisma";

const MARKER_KEY = "busraFullWeekDeleteOthersVersion";
const VERSION = "busra-7days-delete-others-2026-12-24";

/**
 * Deletes every practitioner except Büşra (reassigning any linked appointments
 * to Büşra first so no booking history is lost), links Büşra to all active services,
 * and opens all 7 weekdays (0..6, 00:00–23:59) for Büşra so studio Horaires edits
 * in the Admin Panel immediately control the live booking calendar without clipping.
 */
export async function syncBusraOnlyFullWeek() {
  const marker = await prisma.siteContent.findUnique({ where: { key: MARKER_KEY } });
  if (marker?.value === JSON.stringify(VERSION)) return { applied: false };

  const all = await prisma.practitioner.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include: { _count: { select: { appointments: true } } },
  });

  let busra = all.find((p) => {
    const n = p.name.trim().toLowerCase();
    return n === "büşra" || n === "busra";
  });

  if (!busra) {
    if (all.length > 0) {
      busra = all[0];
      await prisma.practitioner.update({
        where: { id: busra.id },
        data: { name: "Büşra", active: true, sortOrder: 1 },
      });
    } else {
      const created = await prisma.practitioner.create({
        data: {
          name: "Büşra",
          titleFr: "Esthéticienne diplômée & fondatrice",
          titleNl: "Gediplomeerd schoonheidsspecialiste & oprichtster",
          titleEn: "Qualified esthetician & founder",
          bioFr: "Fondatrice de Level Skin Studio, dédiée à une approche douce, attentive et personnalisée de votre peau.",
          bioNl: "Oprichtster van Level Skin Studio, toegewijd aan een zachte, aandachtige en persoonlijke benadering van uw huid.",
          bioEn: "Founder of Level Skin Studio, dedicated to a gentle, attentive and personalized approach to your skin.",
          imageUrl: "/media/busra-portrait.jpg",
          active: true,
          sortOrder: 1,
        },
        include: { _count: { select: { appointments: true } } },
      });
      busra = created;
    }
  } else {
    await prisma.practitioner.update({
      where: { id: busra.id },
      data: { active: true, sortOrder: 1 },
    });
  }

  const deleted: string[] = [];
  for (const p of all) {
    if (p.id === busra.id) continue;
    await prisma.appointment.updateMany({
      where: { practitionerId: p.id },
      data: { practitionerId: busra.id },
    });
    await prisma.practitionerService.deleteMany({ where: { practitionerId: p.id } });
    await prisma.practitionerHour.deleteMany({ where: { practitionerId: p.id } });
    await prisma.practitioner.delete({ where: { id: p.id } });
    deleted.push(`${p.name} (${p.id})`);
  }

  const services = await prisma.service.findMany({ where: { active: true }, select: { id: true } });
  for (const svc of services) {
    await prisma.practitionerService.upsert({
      where: { practitionerId_serviceId: { practitionerId: busra.id, serviceId: svc.id } },
      update: {},
      create: { practitionerId: busra.id, serviceId: svc.id },
    });
  }

  // Open all 7 days (0..6) wide (00:00–23:59) so studio OpeningHour edits always take full effect.
  await prisma.practitionerHour.deleteMany({ where: { practitionerId: busra.id } });
  await prisma.practitionerHour.createMany({
    data: [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
      practitionerId: busra!.id,
      weekday,
      startMin: 0,
      endMin: 1439,
    })),
  });

  await prisma.siteContent.upsert({
    where: { key: MARKER_KEY },
    update: { value: JSON.stringify(VERSION) },
    create: { key: MARKER_KEY, value: JSON.stringify(VERSION) },
  });

  const opening = await prisma.openingHour.findMany({ orderBy: { weekday: "asc" } });
  console.log("syncBusraOnlyFullWeek applied:", { busraId: busra.id, deleted, opening });
  return { applied: true, busraId: busra.id, deletedCount: deleted.length };
}
