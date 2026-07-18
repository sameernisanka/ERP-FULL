import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { departmentSchema } from "@erp/shared";
import { successResponse, errorResponse } from "@/lib/api";

export async function GET() {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const departments = await prisma.department.findMany({
    where: { userId: (session.user as any).id },
    include: { _count: { select: { employees: true } } },
    orderBy: { name: "asc" },
  });
  return successResponse(departments);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  try {
    const body = await req.json();
    const parsed = departmentSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.errors[0]?.message || "Invalid input");
    const department = await prisma.department.create({ data: { ...parsed.data, userId: (session.user as any).id } });
    return successResponse(department, 201);
  } catch { return errorResponse("Failed to create department"); }
}
