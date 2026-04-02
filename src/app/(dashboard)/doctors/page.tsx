import { prisma } from "@/lib/prisma";
import { DoctorsClient } from "@/components/doctors/doctors-client";

export const metadata = { title: "Doctors – MediCare HMS" };

export default async function DoctorsPage() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let doctors: any[] = [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let departments: any[] = [];
  try {
    [doctors, departments] = await Promise.all([
      prisma.doctor.findMany({
        include: {
          user: { select: { name: true, email: true, image: true } },
          department: { select: { name: true, type: true } },
          _count: { select: { appointments: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.department.findMany({ orderBy: { name: "asc" } }),
    ]);
  } catch { /* no DB connected */ }

  return <DoctorsClient initialDoctors={doctors} departments={departments} />;
}
