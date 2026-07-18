import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { productSchema } from "@erp/shared";
import { successResponse, errorResponse } from "@/lib/api";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const product = await prisma.product.findFirst({
    where: { id: params.id, userId: (session.user as any).id },
    include: { category: true, supplier: true, movements: { orderBy: { createdAt: "desc" }, take: 20 } },
  });
  if (!product) return errorResponse("Product not found", 404);
  return successResponse(product);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  try {
    const body = await req.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.errors[0]?.message || "Invalid input");

    const existing = await prisma.product.findUnique({ where: { sku: parsed.data.sku } });
    if (existing && existing.id !== params.id) return errorResponse("SKU already in use");

    const result = await prisma.product.updateMany({
      where: { id: params.id, userId: (session.user as any).id },
      data: { ...parsed.data, categoryId: parsed.data.categoryId || null, supplierId: parsed.data.supplierId || null },
    });
    if (result.count === 0) return errorResponse("Product not found", 404);
    return successResponse({ message: "Product updated" });
  } catch { return errorResponse("Failed to update product"); }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const result = await prisma.product.deleteMany({ where: { id: params.id, userId: (session.user as any).id } });
  if (result.count === 0) return errorResponse("Product not found", 404);
  return successResponse({ message: "Product deleted" });
}
