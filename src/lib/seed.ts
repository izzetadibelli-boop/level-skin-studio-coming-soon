import { hashSync } from "bcryptjs";
import { randomBytes } from "crypto";
import { defaults } from "./defaults";
import { applyPreviewAccounts } from "./preview-accounts";
import { prisma } from "./prisma";
import { treatmentCatalog } from "./treatment-catalog";
import { addDays, brusselsToday } from "./time";

const weekdayHours = (endSat = 1080) => [
  ...[2, 3, 4, 5].map((weekday) => ({ weekday, startMin: 600, endMin: 1140 })),
  { weekday: 6, startMin: 600, endMin: endSat },
];

export async function seed(opts: { reset?: boolean } = {}) {
  if (opts.reset) {
    await prisma.notification.deleteMany();
    await prisma.emailLog.deleteMany();
    await prisma.appointment.deleteMany();
    await prisma.practitionerHour.deleteMany();
    await prisma.practitionerService.deleteMany();
    await prisma.practitioner.deleteMany();
    await prisma.service.deleteMany();
    await prisma.openingHour.deleteMany();
    await prisma.closedDay.deleteMany();
    await prisma.galleryImage.deleteMany();
    await prisma.siteContent.deleteMany();
    await prisma.user.deleteMany();
  }

  const admin = await prisma.user.create({
    data: {
      email: "admin@levelskinstudio.be",
      name: "Administration",
      phone: "+3220000000",
      role: "ADMIN",
      locale: "fr",
      passwordHash: hashSync("StudioAdmin!2026", 10),
    },
  });
  const client = await prisma.user.create({
    data: {
      email: "cliente@example.com",
      name: "Claire Dupont",
      phone: "+32 470 00 00 00",
      role: "CUSTOMER",
      locale: "fr",
      passwordHash: hashSync("Cliente!2026", 10),
    },
  });

  const camille = await prisma.practitioner.create({
    data: {
      name: "Camille D.",
      titleFr: "Praticienne — profil exemple",
      titleNl: "Specialist — voorbeeldprofiel",
      titleEn: "Practitioner — example profile",
      bioFr: "Visage et regard. Une présence calme, un diagnostic sans détour. Fiche d'exemple.",
      bioNl: "Gezicht en blik. Een rustige aanwezigheid, een heldere lezing. Voorbeeldfiche.",
      bioEn: "Face and eye area. A quiet presence, a direct reading of the skin. Example profile.",
      imageUrl: "/media/staff-1.jpg",
      sortOrder: 1,
      hours: { create: weekdayHours() },
    },
  });
  const ines = await prisma.practitioner.create({
    data: {
      name: "Inès B.",
      titleFr: "Praticienne — profil exemple",
      titleNl: "Specialist — voorbeeldprofiel",
      titleEn: "Practitioner — example profile",
      bioFr: "Hydratation et dos. Elle prend le temps du confort. Fiche d'exemple.",
      bioNl: "Hydratatie en rug. Ze neemt de tijd voor comfort. Voorbeeldfiche.",
      bioEn: "Hydration and back. She makes time for comfort. Example profile.",
      imageUrl: "/media/staff-2.jpg",
      sortOrder: 2,
      hours: { create: weekdayHours(1080) },
    },
  });

  const services = treatmentCatalog.map((item) => ({
    ...item,
    practitionerIds: [camille.id, ines.id],
  }));

  const createdServices = [];
  for (const item of services) {
    const { practitionerIds, ...data } = item;
    createdServices.push(
      await prisma.service.create({
        data: {
          ...data,
          practitioners: { create: practitionerIds.map((practitionerId) => ({ practitionerId })) },
        },
      }),
    );
  }

  for (let weekday = 0; weekday < 7; weekday++) {
    const closed = weekday === 0 || weekday === 1;
    await prisma.openingHour.create({
      data: { weekday, closed, startMin: 600, endMin: weekday === 6 ? 1080 : 1140 },
    });
  }

  const today = brusselsToday();
  await prisma.closedDay.create({
    data: { date: addDays(today, 21), reason: "Fermeture exemple" },
  });

  const glow = createdServices[0];
  const ritual = createdServices[1];
  const todayAppt = await prisma.appointment.create({
    data: {
      serviceId: glow.id,
      practitionerId: camille.id,
      customerId: client.id,
      customerName: client.name,
      customerEmail: client.email,
      customerPhone: client.phone,
      date: today,
      startMin: 11 * 60,
      endMin: 11 * 60 + glow.durationMin,
      status: "CONFIRMED",
      locale: "fr",
      manageToken: randomBytes(24).toString("hex"),
      notes: "Rendez-vous exemple du jour.",
    },
  });
  const upcoming = await prisma.appointment.create({
    data: {
      serviceId: ritual.id,
      practitionerId: ines.id,
      customerId: client.id,
      customerName: client.name,
      customerEmail: client.email,
      customerPhone: client.phone,
      date: addDays(today, 4),
      startMin: 15 * 60,
      endMin: 15 * 60 + ritual.durationMin,
      status: "CONFIRMED",
      locale: "fr",
      manageToken: randomBytes(24).toString("hex"),
    },
  });
  await prisma.appointment.create({
    data: {
      serviceId: glow.id,
      practitionerId: camille.id,
      customerId: client.id,
      customerName: client.name,
      customerEmail: client.email,
      customerPhone: client.phone,
      date: addDays(today, -6),
      startMin: 10 * 60 + 30,
      endMin: 10 * 60 + 30 + glow.durationMin,
      status: "COMPLETED",
      locale: "fr",
      manageToken: randomBytes(24).toString("hex"),
    },
  });

  await prisma.notification.create({
    data: {
      type: "BOOKING",
      title: "Nouveau rendez-vous",
      body: `${client.name} · ${glow.nameFr} · aujourd'hui · 11:00 · ${camille.name}`,
      appointmentId: todayAppt.id,
      read: false,
    },
  });

  const gallery = [
    ["/media/meso/melan-130.jpg", "mesoprotech melan 130 pigment control SPF 50+, tenu en main", "mesoprotech melan 130 pigment control SPF 50+, in de hand", "mesoprotech melan 130 pigment control SPF 50+, held in hand"],
    ["/media/meso/purifying-mousse.jpg", "purifying mousse mesoestetic, composition", "purifying mousse mesoestetic, compositie", "purifying mousse mesoestetic, arrangement"],
    ["/media/meso/sun-mist.jpg", "mesoprotech facial sun mist SPF 50+", "mesoprotech facial sun mist SPF 50+", "mesoprotech facial sun mist SPF 50+"],
    ["/media/meso/cleansing-range.jpg", "Gamme nettoyante mesoestetic : purifying mousse, brightening foam, hydracream fusion, micellar biphasic, hydration mist", "Reinigingsgamma mesoestetic: purifying mousse, brightening foam, hydracream fusion, micellar biphasic, hydration mist", "mesoestetic cleansing range: purifying mousse, brightening foam, hydracream fusion, micellar biphasic, hydration mist"],
    ["/media/meso/melan-tran3x.jpg", "melan tran3x gel cream et concentrate", "melan tran3x gel cream en concentrate", "melan tran3x gel cream and concentrate"],
    ["/media/meso/sun-pouch.jpg", "mesoprotech melan 130 et body sun spray, protection solaire", "mesoprotech melan 130 en body sun spray, zonbescherming", "mesoprotech melan 130 and body sun spray, sun protection"],
    ["/media/meso/ha-densimatrix.jpg", "ha densimatrix lips et ha densimatrix serum, hydratation", "ha densimatrix lips en ha densimatrix serum, hydratatie", "ha densimatrix lips and ha densimatrix serum, hydration"],
    ["/media/meso/blemiderm.jpg", "blemiderm treatment, local control et caps", "blemiderm treatment, local control en caps", "blemiderm treatment, local control and caps"],
    ["/media/meso/skin-balance.jpg", "skin balance concentrate, peaux sensibles", "skin balance concentrate, gevoelige huid", "skin balance concentrate, sensitive skin"],
    ["/media/meso/exopeptide.jpg", "Gamme exopeptide : balance mist, serum, cream, night balance caps, day vitality patch", "Exopeptide-gamma: balance mist, serum, cream, night balance caps, day vitality patch", "Exopeptide range: balance mist, serum, cream, night balance caps, day vitality patch"],
    ["/media/studio/portrait.jpg", "Portrait au studio, veste ivoire", "Portret in het atelier, ivoorkleurige blazer", "Studio portrait, ivory blazer"],
  ] as const;
  for (const [index, row] of gallery.entries()) {
    await prisma.galleryImage.create({
      data: { url: row[0], altFr: row[1], altNl: row[2], altEn: row[3], sortOrder: index + 1 },
    });
  }

  for (const [key, value] of Object.entries(defaults)) {
    await prisma.siteContent.create({ data: { key, value: JSON.stringify(value) } });
  }

  await applyPreviewAccounts();

  return { admin: admin.email, client: client.email, upcoming: upcoming.id };
}

export async function ensureSeed() {
  const count = await prisma.user.count();
  if (count > 0) return;
  await seed();
}
