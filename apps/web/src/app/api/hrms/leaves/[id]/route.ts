import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { successResponse, errorResponse } from "@/lib/api";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  try {
    const { status, approvedBy } = await req.json();
    const result = await prisma.leave.updateMany({ where: { id: params.id, userId: (session.user as any).id }, data: { status, approvedBy } });
    if (result.count === 0) return errorResponse("Leave not found", 404);
    return successResponse({ message: `Leave ${status.toLowerCase()}` });
  } catch { return errorResponse("Failed to update leave"); }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const result = await prisma.leave.deleteMany({ where: { id: params.id, userId: (session.user as any).id } });
  if (result.count === 0) return errorResponse("Leave not found", 404);
  return successResponse({ message: "Leave deleted" });
}
