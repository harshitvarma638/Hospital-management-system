import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function GET() {
  const doctors = await prisma.doctor.findMany({
    include: {
      user: { select: { name: true, email: true, image: true } },
      department: { select: { name: true, type: true } },
      _count: { select: { appointments: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(doctors);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, departmentId, specialization, phone, qualification, experience, consultationFee } = body;

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json({ error: "Email already exists" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash("Doctor@123", 10);
    const count = await prisma.doctor.count();
    const employeeId = `DOC${String(count + 1).padStart(5, "0")}`;

    const doctor = await prisma.doctor.create({
      data: {
        employeeId,
        specialization,
        phone,
        qualification,
        experience: experience ? parseInt(experience) : null,
        consultationFee: consultationFee ? parseFloat(consultationFee) : 0,
        department: { connect: { id: departmentId } },
        user: {
          create: {
            name,
            email,
            password: hashedPassword,
            role: "DOCTOR" as const,
          },
        },
      },
      include: {
        user: { select: { name: true, email: true } },
        department: { select: { name: true, type: true } },
        _count: { select: { appointments: true } },
      },
    });

    return NextResponse.json(doctor, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to create doctor" }, { status: 500 });
  }
}
