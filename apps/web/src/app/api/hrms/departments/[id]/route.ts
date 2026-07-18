import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { successResponse, errorResponse } from "@/lib/api";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  try {
    const { name, description, color } = await req.json();
    const result = await prisma.department.updateMany({ where: { id: params.id, userId: (session.user as any).id }, data: { name, description, color } });
    if (result.count === 0) return errorResponse("Department not found", 404);
    return successResponse({ message: "Department updated" });
  } catch { return errorResponse("Failed to update department"); }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const count = await prisma.employee.count({ where: { departmentId: params.id } });
  if (count > 0) return errorResponse(`Cannot delete: ${count} employees in this department`);
  const result = await prisma.department.deleteMany({ where: { id: params.id, userId: (session.user as any).id } });
  if (result.count === 0) return errorResponse("Department not found", 404);
  return successResponse({ message: "Department deleted" });
}
