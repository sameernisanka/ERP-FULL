import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { stockMovementSchema } from "@erp/shared";
import { successResponse, errorResponse, paginatedResponse, getPaginationParams } from "@/lib/api";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const { page, limit, skip, sortBy, sortOrder } = getPaginationParams(new URL(req.url).searchParams);
  const productId = new URL(req.url).searchParams.get("productId") || "";
  const type = new URL(req.url).searchParams.get("type") || "";

  const where: any = { userId: (session.user as any).id };
  if (productId) where.productId = productId;
  if (type) where.type = type;

  const [movements, total] = await Promise.all([
    prisma.stockMovement.findMany({
      where, skip, take: limit, orderBy: { [sortBy]: sortOrder },
      include: { product: { select: { name: true, sku: true } } },
    }),
    prisma.stockMovement.count({ where }),
  ]);

  return paginatedResponse(movements, total, page, limit);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  try {
    const body = await req.json();
    const parsed = stockMovementSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.errors[0]?.message || "Invalid input");

    const product = await prisma.product.findFirst({
      where: { id: parsed.data.productId, userId: (session.user as any).id },
    });
    if (!product) return errorResponse("Product not found");

    const movement = await prisma.stockMovement.create({
      data: { ...parsed.data, userId: (session.user as any).id },
    });

    return successResponse(movement, 201);
  } catch { return errorResponse("Failed to record movement"); }
}
