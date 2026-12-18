import { GalleryAdmin } from "@/components/admin/CatalogEditors";
import { prisma } from "@/lib/prisma";

export default async function GalleryAdminPage() {
  const images = await prisma.galleryImage.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div>
      <p className="eyebrow">Images</p>
      <h1 className="mt-2 font-serif text-5xl">Galerie</h1>
      <div className="mt-8">
        <GalleryAdmin images={images} />
      </div>
    </div>
  );
}
