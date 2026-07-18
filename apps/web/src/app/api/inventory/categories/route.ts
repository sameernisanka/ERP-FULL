import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { categorySchema } from "@erp/shared";
import { successResponse, errorResponse } from "@/lib/api";

export async function GET() {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);

  const categories = await prisma.category.findMany({
    where: { userId: (session.user as any).id },
    include: { _count: { select: { products: true } }, children: { select: { id: true, name: true } } },
    orderBy: { name: "asc" },
  });

  return successResponse(categories);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  try {
    const body = await req.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.errors[0]?.message || "Invalid input");
    const category = await prisma.category.create({
      data: { ...parsed.data, userId: (session.user as any).id, parentId: parsed.data.parentId || null },
    });
    return successResponse(category, 201);
  } catch { return errorResponse("Failed to create category"); }
}
