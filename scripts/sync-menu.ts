import { PrismaClient } from "@prisma/client";
import { treatmentCatalog } from "../src/lib/treatment-catalog";

const prisma = new PrismaClient();

async function main() {
const people = await prisma.practitioner.findMany({ where: { active: true } });
const slugs = treatmentCatalog.map((item) => item.slug);
await prisma.service.updateMany({
  where: { slug: { notIn: slugs } },
  data: { active: false, featured: false },
});
for (const item of treatmentCatalog) {
  const existing = await prisma.service.findUnique({ where: { slug: item.slug } });
  const saved = existing
    ? await prisma.service.update({ where: { id: existing.id }, data: { ...item, active: true } })
    : await prisma.service.create({ data: { ...item, active: true } });
  await prisma.practitionerService.deleteMany({ where: { serviceId: saved.id } });
  if (people.length) {
    await prisma.practitionerService.createMany({
      data: people.map((person) => ({ practitionerId: person.id, serviceId: saved.id })),
    });
  }
}
await prisma.galleryImage.deleteMany();
const gallery = [
  ["/media/meso/melan-130.jpg", "mesoprotech melan 130 pigment control SPF 50+, tenu en main", "mesoprotech melan 130 pigment control SPF 50+, in de hand", "mesoprotech melan 130 pigment control SPF 50+, held in hand"],
  ["/media/meso/purifying-mousse.jpg", "purifying mousse mesoestetic, composition", "purifying mousse mesoestetic, compositie", "purifying mousse mesoestetic, arrangement"],
  ["/media/meso/sun-mist.jpg", "mesoprotech facial sun mist SPF 50+", "mesoprotech facial sun mist SPF 50+", "mesoprotech facial sun mist SPF 50+"],
  ["/media/meso/cleansing-range.jpg", "Gamme nettoyante mesoestetic", "Reinigingsgamma mesoestetic", "mesoestetic cleansing range"],
  ["/media/meso/melan-tran3x.jpg", "melan tran3x gel cream et concentrate", "melan tran3x gel cream en concentrate", "melan tran3x gel cream and concentrate"],
  ["/media/meso/sun-pouch.jpg", "mesoprotech melan 130 et body sun spray, protection solaire", "mesoprotech melan 130 en body sun spray, zonbescherming", "mesoprotech melan 130 and body sun spray, sun protection"],
  ["/media/meso/ha-densimatrix.jpg", "ha densimatrix lips et ha densimatrix serum, hydratation", "ha densimatrix lips en ha densimatrix serum, hydratatie", "ha densimatrix lips and ha densimatrix serum, hydration"],
  ["/media/meso/blemiderm.jpg", "blemiderm treatment, local control et caps", "blemiderm treatment, local control en caps", "blemiderm treatment, local control and caps"],
  ["/media/meso/skin-balance.jpg", "skin balance concentrate, peaux sensibles", "skin balance concentrate, gevoelige huid", "skin balance concentrate, sensitive skin"],
  ["/media/meso/exopeptide.jpg", "Gamme exopeptide", "Exopeptide-gamma", "Exopeptide range"],
  ["/media/studio/portrait.jpg", "Portrait au studio, veste ivoire", "Portret in het atelier, ivoorkleurige blazer", "Studio portrait, ivory blazer"],
] as const;
for (const [index, row] of gallery.entries()) {
  await prisma.galleryImage.create({
    data: { url: row[0], altFr: row[1], altNl: row[2], altEn: row[3], sortOrder: index + 1 },
  });
}
const active = await prisma.service.findMany({
  where: { active: true },
  orderBy: { sortOrder: "asc" },
  select: { nameFr: true, categoryFr: true },
});
console.log(active.map((service) => `${service.categoryFr} | ${service.nameFr}`).join("\n"));
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
