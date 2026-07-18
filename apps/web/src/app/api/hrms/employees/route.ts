import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { employeeSchema } from "@erp/shared";
import { successResponse, errorResponse, paginatedResponse, getPaginationParams } from "@/lib/api";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const { page, limit, skip, sortBy, sortOrder } = getPaginationParams(new URL(req.url).searchParams);
  const search = new URL(req.url).searchParams.get("search") || "";
  const departmentId = new URL(req.url).searchParams.get("departmentId") || "";

  const where: any = { userId: (session.user as any).id };
  if (search) where.OR = [{ firstName: { contains: search, mode: "insensitive" } }, { lastName: { contains: search, mode: "insensitive" } }, { email: { contains: search, mode: "insensitive" } }, { position: { contains: search, mode: "insensitive" } }];
  if (departmentId) where.departmentId = departmentId;

  const [employees, total] = await Promise.all([
    prisma.employee.findMany({ where, skip, take: limit, orderBy: { [sortBy]: sortOrder }, include: { department: { select: { name: true, color: true } }, _count: { select: { attendance: true, leaves: true } } } }),
    prisma.employee.count({ where }),
  ]);
  return paginatedResponse(employees, total, page, limit);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  try {
    const body = await req.json();
    const parsed = employeeSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.errors[0]?.message || "Invalid input");
    const employee = await prisma.employee.create({
      data: { ...parsed.data, userId: (session.user as any).id, hireDate: parsed.data.hireDate ? new Date(parsed.data.hireDate) : null, departmentId: parsed.data.departmentId || null },
    });
    return successResponse(employee, 201);
  } catch { return errorResponse("Failed to create employee"); }
}
