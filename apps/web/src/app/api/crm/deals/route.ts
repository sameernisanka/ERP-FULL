import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { dealSchema } from "@erp/shared";
import { successResponse, errorResponse, paginatedResponse, getPaginationParams } from "@/lib/api";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);

  const { searchParams } = new URL(req.url);
  const { page, limit, skip, sortBy, sortOrder } = getPaginationParams(searchParams);
  const status = searchParams.get("status") || "";
  const pipelineId = searchParams.get("pipelineId") || "";

  const where: any = { userId: (session.user as any).id };
  if (status) where.status = status;
  if (pipelineId) where.pipelineId = pipelineId;

  const [deals, total] = await Promise.all([
    prisma.deal.findMany({
      where, skip, take: limit, orderBy: { [sortBy]: sortOrder },
      include: { contact: { select: { firstName: true, lastName: true, company: true } }, pipeline: { select: { name: true } }, stage: { select: { name: true, color: true } } },
    }),
    prisma.deal.count({ where }),
  ]);

  return paginatedResponse(deals, total, page, limit);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);

  try {
    const body = await req.json();
    const parsed = dealSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.errors[0]?.message || "Invalid input");

    const deal = await prisma.deal.create({
      data: { ...parsed.data, expectedClose: parsed.data.expectedClose ? new Date(parsed.data.expectedClose) : null, userId: (session.user as any).id },
    });
    return successResponse(deal, 201);
  } catch { return errorResponse("Failed to create deal"); }
}
