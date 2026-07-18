import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { attendanceSchema } from "@erp/shared";
import { successResponse, errorResponse, paginatedResponse, getPaginationParams } from "@/lib/api";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const { page, limit, skip, sortBy, sortOrder } = getPaginationParams(new URL(req.url).searchParams);
  const employeeId = new URL(req.url).searchParams.get("employeeId") || "";
  const date = new URL(req.url).searchParams.get("date") || "";

  const where: any = { userId: (session.user as any).id };
  if (employeeId) where.employeeId = employeeId;
  if (date) { const d = new Date(date); where.date = { gte: new Date(d.setHours(0,0,0,0)), lte: new Date(d.setHours(23,59,59,999)) }; }

  const [attendance, total] = await Promise.all([
    prisma.attendance.findMany({ where, skip, take: limit, orderBy: { [sortBy]: sortOrder }, include: { employee: { select: { firstName: true, lastName: true, employeeId: true } } } }),
    prisma.attendance.count({ where }),
  ]);
  return paginatedResponse(attendance, total, page, limit);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  try {
    const body = await req.json();
    const parsed = attendanceSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.errors[0]?.message || "Invalid input");

    const date = new Date(parsed.data.date);
    const existing = await prisma.attendance.findUnique({ where: { employeeId_date: { employeeId: parsed.data.employeeId, date } } });
    if (existing) return errorResponse("Attendance already recorded for this date");

    const attendance = await prisma.attendance.create({
      data: { ...parsed.data, userId: (session.user as any).id, date, checkIn: parsed.data.checkIn ? new Date(`${parsed.data.date}T${parsed.data.checkIn}`) : null, checkOut: parsed.data.checkOut ? new Date(`${parsed.data.date}T${parsed.data.checkOut}`) : null },
    });
    return successResponse(attendance, 201);
  } catch { return errorResponse("Failed to record attendance"); }
}
