import { AppointmentEditor } from "@/components/admin/AppointmentEditor";
import { prisma } from "@/lib/prisma";
import { brusselsToday } from "@/lib/time";

export default async function NewAppointmentPage() {
  const [services, practitioners] = await Promise.all([
    prisma.service.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    prisma.practitioner.findMany({ where: { active: true }, include: { services: true }, orderBy: { sortOrder: "asc" } }),
  ]);
  return (
    <div>
      <p className="eyebrow">Agenda</p>
      <h1 className="mt-2 font-serif text-5xl">Nouveau rendez-vous</h1>
      <div className="mt-8">
        <AppointmentEditor
          today={brusselsToday()}
          services={services.map((service) => ({ id: service.id, name: service.nameFr, durationMin: service.durationMin }))}
          practitioners={practitioners.map((person) => ({
            id: person.id,
            name: person.name,
            serviceIds: person.services.map((link) => link.serviceId),
          }))}
        />
      </div>
    </div>
  );
}
