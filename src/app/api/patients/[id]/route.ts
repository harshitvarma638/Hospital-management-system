import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const patient = await prisma.patient.findUnique({
    where: { id },
    include: {
      user: { select: { name: true, email: true, image: true } },
      appointments: {
        include: { doctor: { include: { user: { select: { name: true } } } } },
        orderBy: { date: "desc" },
        take: 10,
      },
      bills: { orderBy: { createdAt: "desc" }, take: 5 },
      records: { orderBy: { recordDate: "desc" }, take: 5 },
    },
  });

  if (!patient) {
    return NextResponse.json({ error: "Patient not found" }, { status: 404 });
  }

  return NextResponse.json(patient);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  try {
    const { name, email, ...patientData } = body;

    const patient = await prisma.patient.update({
      where: { id },
      data: {
        ...patientData,
        dateOfBirth: patientData.dateOfBirth ? new Date(patientData.dateOfBirth) : undefined,
        user: name || email ? { update: { name, email } } : undefined,
      },
      include: { user: { select: { name: true, email: true } } },
    });

    return NextResponse.json(patient);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update patient" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    await prisma.patient.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete patient" }, { status: 500 });
  }
}
