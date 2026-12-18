import { notFound } from "next/navigation";
import { AppointmentEditor } from "@/components/admin/AppointmentEditor";
import { prisma } from "@/lib/prisma";
import { brusselsToday } from "@/lib/time";

export default async function EditAppointmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [appointment, services, practitioners] = await Promise.all([
    prisma.appointment.findUnique({ where: { id } }),
    prisma.service.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.practitioner.findMany({ include: { services: true }, orderBy: { sortOrder: "asc" } }),
  ]);
  if (!appointment) notFound();
  return (
    <div>
      <p className="eyebrow">{appointment.id.slice(-8).toUpperCase()}</p>
      <h1 className="mt-2 font-serif text-5xl">{appointment.customerName}</h1>
      <div className="mt-8">
        <AppointmentEditor
          today={brusselsToday()}
          services={services.map((service) => ({ id: service.id, name: service.nameFr, durationMin: service.durationMin }))}
          practitioners={practitioners.map((person) => ({
            id: person.id,
            name: person.name,
            serviceIds: person.services.map((link) => link.serviceId),
          }))}
          initial={{
            id: appointment.id,
            serviceId: appointment.serviceId,
            practitionerId: appointment.practitionerId,
            date: appointment.date,
            startMin: appointment.startMin,
            name: appointment.customerName,
            email: appointment.customerEmail,
            phone: appointment.customerPhone,
            notes: appointment.notes,
            status: appointment.status,
            locale: appointment.locale,
          }}
        />
      </div>
    </div>
  );
}
