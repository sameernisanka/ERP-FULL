import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { leaveTypeSchema } from "@erp/shared";
import { successResponse, errorResponse } from "@/lib/api";

export async function GET() {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const types = await prisma.leaveType.findMany({
    where: { userId: (session.user as any).id },
    include: { _count: { select: { leaves: true } } },
    orderBy: { name: "asc" },
  });
  return successResponse(types);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  try {
    const body = await req.json();
    const parsed = leaveTypeSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.errors[0]?.message || "Invalid input");
    const type = await prisma.leaveType.create({ data: { ...parsed.data, userId: (session.user as any).id } });
    return successResponse(type, 201);
  } catch { return errorResponse("Failed to create leave type"); }
}
