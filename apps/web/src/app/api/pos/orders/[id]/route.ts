import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { successResponse, errorResponse } from "@/lib/api";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const order = await prisma.posOrder.findFirst({
    where: { id: params.id, userId: (session.user as any).id },
    include: { items: true, session: { select: { sessionNumber: true } } },
  });
  if (!order) return errorResponse("Order not found", 404);
  return successResponse(order);
}
