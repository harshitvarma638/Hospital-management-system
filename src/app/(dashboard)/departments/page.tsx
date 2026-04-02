import { prisma } from "@/lib/prisma";
import { DepartmentsClient } from "@/components/departments/departments-client";

export const metadata = { title: "Departments – MediCare HMS" };

export default async function DepartmentsPage() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let departments: any[] = [];
  try {
    departments = await prisma.department.findMany({
      include: { _count: { select: { doctors: true } } },
      orderBy: { name: "asc" },
    });
  } catch { /* no DB connected */ }

  return <DepartmentsClient initialDepartments={departments} />;
}
