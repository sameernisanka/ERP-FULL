import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { successResponse, errorResponse } from "@/lib/api";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  try {
    const { name, description, color, parentId } = await req.json();
    const result = await prisma.category.updateMany({
      where: { id: params.id, userId: (session.user as any).id },
      data: { name, description, color, parentId: parentId || null },
    });
    if (result.count === 0) return errorResponse("Category not found", 404);
    return successResponse({ message: "Category updated" });
  } catch { return errorResponse("Failed to update category"); }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const products = await prisma.product.count({ where: { categoryId: params.id } });
  if (products > 0) return errorResponse(`Cannot delete: ${products} products in this category`);
  const result = await prisma.category.deleteMany({ where: { id: params.id, userId: (session.user as any).id } });
  if (result.count === 0) return errorResponse("Category not found", 404);
  return successResponse({ message: "Category deleted" });
}
