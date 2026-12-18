import { StaffAdmin } from "@/components/admin/CatalogEditors";
import { prisma } from "@/lib/prisma";

export default async function StaffPage() {
  const [people, services, gallery] = await Promise.all([
    prisma.practitioner.findMany({ orderBy: { sortOrder: "asc" }, include: { hours: true, services: true } }),
    prisma.service.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    prisma.galleryImage.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  return (
    <div>
      <p className="eyebrow">Équipe</p>
      <h1 className="mt-2 font-serif text-5xl">Praticiennes</h1>
      <div className="mt-8">
        <StaffAdmin
          gallery={gallery.map((image) => ({ url: image.url, alt: image.altFr }))}
          services={services.map((service) => ({ id: service.id, name: service.nameFr }))}
          people={people.map((person) => ({
            id: person.id,
            name: person.name,
            titleFr: person.titleFr,
            titleNl: person.titleNl,
            titleEn: person.titleEn,
            bioFr: person.bioFr,
            bioNl: person.bioNl,
            bioEn: person.bioEn,
            imageUrl: person.imageUrl,
            active: person.active,
            sortOrder: person.sortOrder,
            serviceIds: person.services.map((link) => link.serviceId),
            hours: person.hours.map((hour) => ({ weekday: hour.weekday, startMin: hour.startMin, endMin: hour.endMin })),
          }))}
        />
      </div>
    </div>
  );
}
