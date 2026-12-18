import { ServicesAdmin } from "@/components/admin/CatalogEditors";
import { prisma } from "@/lib/prisma";

export default async function ServicesPage() {
  const [services, practitioners, gallery] = await Promise.all([
    prisma.service.findMany({ orderBy: { sortOrder: "asc" }, include: { practitioners: true } }),
    prisma.practitioner.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    prisma.galleryImage.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  return (
    <div>
      <p className="eyebrow">Carte</p>
      <h1 className="mt-2 font-serif text-5xl">Soins</h1>
      <p className="mt-3 max-w-xl text-sm text-mute">Nom, texte, liste, photo, prix, durée, ordre et visibilité. Enregistrez pour mettre le site à jour.</p>
      <div className="mt-8">
        <ServicesAdmin
          gallery={gallery.map((image) => ({ url: image.url, alt: image.altFr }))}
          practitioners={practitioners.map((person) => ({ id: person.id, name: person.name }))}
          services={services.map((service) => ({
            id: service.id,
            slug: service.slug,
            nameFr: service.nameFr,
            nameNl: service.nameNl,
            nameEn: service.nameEn,
            descriptionFr: service.descriptionFr,
            descriptionNl: service.descriptionNl,
            descriptionEn: service.descriptionEn,
            pointsFr: service.pointsFr,
            pointsNl: service.pointsNl,
            pointsEn: service.pointsEn,
            categoryFr: service.categoryFr,
            categoryNl: service.categoryNl,
            categoryEn: service.categoryEn,
            priceCents: service.priceCents,
            durationMin: service.durationMin,
            imageUrl: service.imageUrl,
            active: service.active,
            featured: service.featured,
            sortOrder: service.sortOrder,
            practitionerIds: service.practitioners.map((link) => link.practitionerId),
          }))}
        />
      </div>
    </div>
  );
}
