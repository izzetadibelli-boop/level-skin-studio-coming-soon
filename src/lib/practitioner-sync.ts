import { prisma } from "./prisma";

const MARKER_KEY = "practitionerSyncVersion";
const VERSION = "busra-2026-12-24";

const BUSRA_DATA = {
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
};

function isExamplePractitioner(p: { name: string; titleFr: string; titleNl: string; titleEn: string }) {
  const n = p.name.trim().toLowerCase();
  const t = `${p.titleFr} ${p.titleNl} ${p.titleEn}`.toLowerCase();
  return (
    n === "camille d." ||
    n === "inès b." ||
    n === "ines b." ||
    t.includes("exemple") ||
    t.includes("example") ||
    t.includes("voorbeeld")
  );
}

/**
 * Replaces the seeded demo practitioners (Camille D., Inès B.) with Büşra once per VERSION,
 * attaches her portrait (/media/busra-portrait.jpg), links all active services, and ensures
 * her working hours match the studio's open days. Future admin edits are preserved.
 */
export async function syncBusraPractitioner() {
  const marker = await prisma.siteContent.findUnique({ where: { key: MARKER_KEY } });
  if (marker?.value === JSON.stringify(VERSION)) return { applied: false };

  const all = await prisma.practitioner.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include: { hours: true, _count: { select: { appointments: true } } },
  });

  let busra = all.find((p) => p.name.trim().toLowerCase() === "büşra" || p.name.trim().toLowerCase() === "busra");
  if (!busra) {
    const camille = all.find((p) => p.name.trim().toLowerCase() === "camille d.") ?? all.find(isExamplePractitioner);
    if (camille) {
      await prisma.practitioner.update({ where: { id: camille.id }, data: BUSRA_DATA });
      busra = { ...camille, ...BUSRA_DATA };
    } else {
      const created = await prisma.practitioner.create({
        data: BUSRA_DATA,
        include: { hours: true, _count: { select: { appointments: true } } },
      });
      busra = created;
    }
  } else {
    await prisma.practitioner.update({
      where: { id: busra.id },
      data: { ...BUSRA_DATA },
    });
  }

  // Remove or deactivate remaining example practitioners so only Büşra appears.
  for (const p of all) {
    if (p.id === busra.id) continue;
    if (!isExamplePractitioner(p)) continue;
    await prisma.practitionerService.deleteMany({ where: { practitionerId: p.id } });
    if (p._count.appointments === 0) {
      await prisma.practitionerHour.deleteMany({ where: { practitionerId: p.id } });
      await prisma.practitioner.delete({ where: { id: p.id } });
    } else {
      await prisma.practitioner.update({ where: { id: p.id }, data: { active: false } });
    }
  }

  // Link Büşra to every active service.
  const activeServices = await prisma.service.findMany({ where: { active: true }, select: { id: true } });
  for (const svc of activeServices) {
    await prisma.practitionerService.upsert({
      where: { practitionerId_serviceId: { practitionerId: busra.id, serviceId: svc.id } },
      update: {},
      create: { practitionerId: busra.id, serviceId: svc.id },
    });
  }

  // Ensure Büşra has opening hours matching the studio's open weekdays.
  const existingHours = await prisma.practitionerHour.count({ where: { practitionerId: busra.id } });
  if (existingHours === 0) {
    const opening = await prisma.openingHour.findMany({ where: { closed: false } });
    const rows =
      opening.length > 0
        ? opening.map((h) => ({
            practitionerId: busra!.id,
            weekday: h.weekday,
            startMin: h.startMin,
            endMin: h.endMin,
          }))
        : [
            ...[2, 3, 4, 5].map((weekday) => ({ practitionerId: busra!.id, weekday, startMin: 600, endMin: 1140 })),
            { practitionerId: busra!.id, weekday: 6, startMin: 600, endMin: 1080 },
          ];
    await prisma.practitionerHour.createMany({ data: rows });
  }

  await prisma.siteContent.upsert({
    where: { key: MARKER_KEY },
    update: { value: JSON.stringify(VERSION) },
    create: { key: MARKER_KEY, value: JSON.stringify(VERSION) },
  });
  return { applied: true, practitionerId: busra.id };
}
