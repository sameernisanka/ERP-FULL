import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { leadSchema } from "@erp/shared";
import { successResponse, errorResponse, paginatedResponse, getPaginationParams } from "@/lib/api";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);

  const { searchParams } = new URL(req.url);
  const { page, limit, skip, sortBy, sortOrder } = getPaginationParams(searchParams);
  const search = searchParams.get("search") || "";
  const status = searchParams.get("status") || "";

  const where: any = { userId: (session.user as any).id };
  if (search) where.OR = [{ firstName: { contains: search, mode: "insensitive" } }, { lastName: { contains: search, mode: "insensitive" } }, { email: { contains: search, mode: "insensitive" } }, { company: { contains: search, mode: "insensitive" } }];
  if (status) where.status = status;

  const [leads, total] = await Promise.all([
    prisma.lead.findMany({ where, skip, take: limit, orderBy: { [sortBy]: sortOrder }, include: { _count: { select: { activities: true } } } }),
    prisma.lead.count({ where }),
  ]);

  return paginatedResponse(leads, total, page, limit);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);

  try {
    const body = await req.json();
    const parsed = leadSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.errors[0]?.message || "Invalid input");

    const lead = await prisma.lead.create({ data: { ...parsed.data, userId: (session.user as any).id } });
    return successResponse(lead, 201);
  } catch {
    return errorResponse("Failed to create lead");
  }
}
