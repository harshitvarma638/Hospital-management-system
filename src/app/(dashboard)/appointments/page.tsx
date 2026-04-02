import { prisma } from "@/lib/prisma";
import { AppointmentsClient } from "@/components/appointments/appointments-client";

export const metadata = { title: "Appointments – MediCare HMS" };

export default async function AppointmentsPage() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let appointments: any[] = [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let patients: any[] = [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let doctors: any[] = [];
  try {
    [appointments, patients, doctors] = await Promise.all([
      prisma.appointment.findMany({
        include: {
          patient: { include: { user: { select: { name: true, email: true } } } },
          doctor: {
            include: {
              user: { select: { name: true } },
              department: { select: { name: true } },
            },
          },
        },
        orderBy: [{ date: "desc" }, { startTime: "asc" }],
      }),
      prisma.patient.findMany({
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.doctor.findMany({
        include: {
          user: { select: { name: true } },
          department: { select: { name: true } },
        },
        where: { isAvailable: true },
      }),
    ]);
  } catch { /* no DB connected */ }

  return (
    <AppointmentsClient
      initialAppointments={appointments}
      patients={patients}
      doctors={doctors}
    />
  );
}
