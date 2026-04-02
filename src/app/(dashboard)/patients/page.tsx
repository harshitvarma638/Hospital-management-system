import { prisma } from "@/lib/prisma";
import { PatientsClient } from "@/components/patients/patients-client";

export const metadata = { title: "Patients – MediCare HMS" };

export default async function PatientsPage() {
  let patients: Awaited<ReturnType<typeof prisma.patient.findMany<{ include: { user: { select: { name: true; email: true } } } }>>> = [];
  try {
    patients = await prisma.patient.findMany({
      include: { user: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
    });
  } catch { /* no DB connected */ }

  return <PatientsClient initialPatients={patients} />;
}
