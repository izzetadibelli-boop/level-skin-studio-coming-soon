import { HoursAdmin } from "@/components/admin/CatalogEditors";
import { prisma } from "@/lib/prisma";

export default async function HoursPage() {
  const [opening, closed] = await Promise.all([
    prisma.openingHour.findMany(),
    prisma.closedDay.findMany({ orderBy: { date: "asc" } }),
  ]);
  return (
    <div>
      <p className="eyebrow">Studio</p>
      <h1 className="mt-2 font-serif text-5xl">Horaires</h1>
      <p className="mt-3 max-w-xl text-sm text-mute">Les créneaux proposés en ligne respectent ces heures, les jours fermés et les plages de chaque praticienne.</p>
      <div className="mt-8">
        <HoursAdmin opening={opening} closed={closed} />
      </div>
    </div>
  );
}
