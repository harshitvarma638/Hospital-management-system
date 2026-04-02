import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { BillStatus } from "@prisma/client";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  try {
    const bill = await prisma.bill.update({
      where: { id },
      data: {
        status: body.status as BillStatus,
        paidAmount: body.paidAmount !== undefined ? parseFloat(body.paidAmount) : undefined,
        paidAt: body.status === "PAID" ? new Date() : undefined,
      },
      include: {
        patient: { include: { user: { select: { name: true, email: true } } } },
        items: true,
      },
    });
    return NextResponse.json(bill);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update bill" }, { status: 500 });
  }
}
