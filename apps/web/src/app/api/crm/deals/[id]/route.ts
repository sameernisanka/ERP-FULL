import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { dealSchema } from "@erp/shared";
import { successResponse, errorResponse } from "@/lib/api";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const deal = await prisma.deal.findFirst({
    where: { id: params.id, userId: (session.user as any).id },
    include: { contact: true, pipeline: true, stage: true, activities: true, notes: true },
  });
  if (!deal) return errorResponse("Deal not found", 404);
  return successResponse(deal);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  try {
    const body = await req.json();
    const parsed = dealSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.errors[0]?.message || "Invalid input");
    const result = await prisma.deal.updateMany({
      where: { id: params.id, userId: (session.user as any).id },
      data: { ...parsed.data, expectedClose: parsed.data.expectedClose ? new Date(parsed.data.expectedClose) : null },
    });
    if (result.count === 0) return errorResponse("Deal not found", 404);
    return successResponse({ message: "Deal updated" });
  } catch { return errorResponse("Failed to update deal"); }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const result = await prisma.deal.deleteMany({ where: { id: params.id, userId: (session.user as any).id } });
  if (result.count === 0) return errorResponse("Deal not found", 404);
  return successResponse({ message: "Deal deleted" });
}
