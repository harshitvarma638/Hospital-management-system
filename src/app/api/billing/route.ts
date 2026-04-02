import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const bills = await prisma.bill.findMany({
    include: {
      patient: { include: { user: { select: { name: true, email: true } } } },
      items: true,
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(bills);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { patientId, appointmentId, items, discount = 0, tax = 0, notes, dueDate } = body;

    const amount = items.reduce((sum: number, i: { quantity: number; unitPrice: number }) => sum + i.quantity * i.unitPrice, 0);
    const totalAmount = amount - discount + (amount * tax) / 100;

    const count = await prisma.bill.count();
    const billNumber = `BILL${String(count + 1).padStart(6, "0")}`;

    const bill = await prisma.bill.create({
      data: {
        billNumber,
        patientId,
        appointmentId: appointmentId || null,
        amount,
        discount,
        tax,
        totalAmount,
        dueDate: dueDate ? new Date(dueDate) : null,
        notes,
        items: {
          create: items.map((i: { description: string; quantity: number; unitPrice: number }) => ({
            description: i.description,
            quantity: i.quantity,
            unitPrice: i.unitPrice,
            total: i.quantity * i.unitPrice,
          })),
        },
      },
      include: {
        patient: { include: { user: { select: { name: true, email: true } } } },
        items: true,
      },
    });

    return NextResponse.json(bill, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to create bill" }, { status: 500 });
  }
}
