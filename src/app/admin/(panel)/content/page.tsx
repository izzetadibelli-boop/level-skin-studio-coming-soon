import { ContentStudio } from "@/components/admin/ContentStudio";
import { getContent } from "@/lib/content";
import { prisma } from "@/lib/prisma";

export default async function ContentPage() {
  const [content, gallery] = await Promise.all([getContent(), prisma.galleryImage.findMany({ orderBy: { sortOrder: "asc" } })]);
  return (
    <div>
      <p className="eyebrow">Site</p>
      <h1 className="mt-2 font-serif text-5xl">Contenus</h1>
      <p className="mt-3 max-w-2xl text-sm text-mute">Choisissez la langue, modifiez le texte ou l’image, puis enregistrez. Les soins se règlent dans Soins, les horaires dans Horaires, les photos dans Galerie.</p>
      <div className="mt-8">
        <ContentStudio initial={content} gallery={gallery.map((image) => ({ url: image.url, alt: image.altFr }))} />
      </div>
    </div>
  );
}
