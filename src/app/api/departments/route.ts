import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { DepartmentType } from "@prisma/client";

export async function GET() {
  const departments = await prisma.department.findMany({
    include: { _count: { select: { doctors: true } } },
    orderBy: { name: "asc" },
  });
  return NextResponse.json(departments);
}

export async function POST(request: Request) {
  try {
    const { name, type, description } = await request.json();
    const department = await prisma.department.create({
      data: { name, type: type as DepartmentType, description },
      include: { _count: { select: { doctors: true } } },
    });
    return NextResponse.json(department, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create department" }, { status: 500 });
  }
}
