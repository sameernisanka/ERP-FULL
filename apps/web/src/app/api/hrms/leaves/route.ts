import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { leaveSchema } from "@erp/shared";
import { successResponse, errorResponse, paginatedResponse, getPaginationParams } from "@/lib/api";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const { page, limit, skip, sortBy, sortOrder } = getPaginationParams(new URL(req.url).searchParams);
  const employeeId = new URL(req.url).searchParams.get("employeeId") || "";
  const status = new URL(req.url).searchParams.get("status") || "";

  const where: any = { userId: (session.user as any).id };
  if (employeeId) where.employeeId = employeeId;
  if (status) where.status = status;

  const [leaves, total] = await Promise.all([
    prisma.leave.findMany({ where, skip, take: limit, orderBy: { [sortBy]: sortOrder }, include: { employee: { select: { firstName: true, lastName: true } }, leaveType: { select: { name: true, color: true } } } }),
    prisma.leave.count({ where }),
  ]);
  return paginatedResponse(leaves, total, page, limit);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  try {
    const body = await req.json();
    const parsed = leaveSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.errors[0]?.message || "Invalid input");

    const leave = await prisma.leave.create({
      data: { ...parsed.data, userId: (session.user as any).id, startDate: new Date(parsed.data.startDate), endDate: new Date(parsed.data.endDate), status: "PENDING" },
    });
    return successResponse(leave, 201);
  } catch { return errorResponse("Failed to create leave request"); }
}
