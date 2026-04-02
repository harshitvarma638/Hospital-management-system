import { prisma } from "@/lib/prisma";
import { BillingClient } from "@/components/billing/billing-client";

export const metadata = { title: "Billing – MediCare HMS" };

export default async function BillingPage() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let bills: any[] = [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let patients: any[] = [];
  try {
    [bills, patients] = await Promise.all([
      prisma.bill.findMany({
        include: {
          patient: { include: { user: { select: { name: true, email: true } } } },
          items: true,
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.patient.findMany({
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
      }),
    ]);
  } catch { /* no DB connected */ }

  return <BillingClient initialBills={bills} patients={patients} />;
}
