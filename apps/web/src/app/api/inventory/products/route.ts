import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { productSchema } from "@erp/shared";
import { successResponse, errorResponse, paginatedResponse, getPaginationParams } from "@/lib/api";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);

  const { searchParams } = new URL(req.url);
  const { page, limit, skip, sortBy, sortOrder } = getPaginationParams(searchParams);
  const search = searchParams.get("search") || "";
  const categoryId = searchParams.get("categoryId") || "";

  const where: any = { userId: (session.user as any).id };
  if (search) where.OR = [{ name: { contains: search, mode: "insensitive" } }, { sku: { contains: search, mode: "insensitive" } }];
  if (categoryId) where.categoryId = categoryId;

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where, skip, take: limit, orderBy: { [sortBy]: sortOrder },
      include: { category: { select: { name: true, color: true } }, supplier: { select: { name: true } }, _count: { select: { movements: true } } },
    }),
    prisma.product.count({ where }),
  ]);

  return paginatedResponse(products, total, page, limit);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  try {
    const body = await req.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.errors[0]?.message || "Invalid input");

    const existing = await prisma.product.findUnique({ where: { sku: parsed.data.sku } });
    if (existing) return errorResponse("SKU already exists");

    const product = await prisma.product.create({
      data: { ...parsed.data, userId: (session.user as any).id, categoryId: parsed.data.categoryId || null, supplierId: parsed.data.supplierId || null },
    });
    return successResponse(product, 201);
  } catch { return errorResponse("Failed to create product"); }
}
