import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { supplierSchema } from "@erp/shared";
import { successResponse, errorResponse, paginatedResponse, getPaginationParams } from "@/lib/api";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const { page, limit, skip, sortBy, sortOrder } = getPaginationParams(new URL(req.url).searchParams);
  const search = new URL(req.url).searchParams.get("search") || "";

  const where: any = { userId: (session.user as any).id };
  if (search) where.OR = [{ name: { contains: search, mode: "insensitive" } }, { email: { contains: search, mode: "insensitive" } }];

  const [suppliers, total] = await Promise.all([
    prisma.supplier.findMany({ where, skip, take: limit, orderBy: { [sortBy]: sortOrder }, include: { _count: { select: { products: true } } } }),
    prisma.supplier.count({ where }),
  ]);

  return paginatedResponse(suppliers, total, page, limit);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  try {
    const body = await req.json();
    const parsed = supplierSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.errors[0]?.message || "Invalid input");
    const supplier = await prisma.supplier.create({ data: { ...parsed.data, userId: (session.user as any).id } });
    return successResponse(supplier, 201);
  } catch { return errorResponse("Failed to create supplier"); }
}
