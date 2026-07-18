import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { successResponse, errorResponse } from "@/lib/api";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const employee = await prisma.employee.findFirst({
    where: { id: params.id, userId: (session.user as any).id },
    include: { department: true, attendance: { orderBy: { date: "desc" }, take: 30 }, leaves: { include: { leaveType: true }, orderBy: { createdAt: "desc" }, take: 10 } },
  });
  if (!employee) return errorResponse("Employee not found", 404);
  return successResponse(employee);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  try {
    const body = await req.json();
    const { firstName, lastName, email, phone, position, departmentId, salary, hireDate, employeeId, address, city, country, emergencyContact, emergencyPhone } = body;
    const result = await prisma.employee.updateMany({
      where: { id: params.id, userId: (session.user as any).id },
      data: { firstName, lastName, email, phone, position, salary, employeeId, address, city, country, emergencyContact, emergencyPhone, departmentId: departmentId || null, hireDate: hireDate ? new Date(hireDate) : null },
    });
    if (result.count === 0) return errorResponse("Employee not found", 404);
    return successResponse({ message: "Employee updated" });
  } catch { return errorResponse("Failed to update employee"); }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const result = await prisma.employee.deleteMany({ where: { id: params.id, userId: (session.user as any).id } });
  if (result.count === 0) return errorResponse("Employee not found", 404);
  return successResponse({ message: "Employee deleted" });
}
