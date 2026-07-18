import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { successResponse, errorResponse } from "@/lib/api";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const posSession = await prisma.posSession.findFirst({
    where: { id: params.id, userId: (session.user as any).id },
    include: { orders: { include: { items: true }, orderBy: { createdAt: "desc" } } },
  });
  if (!posSession) return errorResponse("Session not found", 404);
  return successResponse(posSession);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  try {
    const { closingCash, notes } = await req.json();
    const posSession = await prisma.posSession.findFirst({ where: { id: params.id, userId: (session.user as any).id } });
    if (!posSession) return errorResponse("Session not found", 404);
    if (posSession.status === "CLOSED") return errorResponse("Session already closed");

    const orders = await prisma.posOrder.aggregate({ where: { sessionId: params.id }, _sum: { total: true } });

    const updated = await prisma.posSession.update({
      where: { id: params.id },
      data: { status: "CLOSED", closingCash: closingCash || 0, totalSales: orders._sum.total || 0, closedAt: new Date(), notes: notes || null },
    });
    return successResponse(updated);
  } catch { return errorResponse("Failed to close session"); }
}
