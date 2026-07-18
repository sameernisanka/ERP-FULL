import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { successResponse, errorResponse } from "@/lib/api";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  try {
    const { code, name, type, description, parentId, isActive } = await req.json();
    const result = await prisma.chartAccount.updateMany({
      where: { id: params.id, userId: (session.user as any).id },
      data: { code, name, type, description, parentId: parentId || null, isActive },
    });
    if (result.count === 0) return errorResponse("Account not found", 404);
    return successResponse({ message: "Account updated" });
  } catch { return errorResponse("Failed to update account"); }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const lines = await prisma.journalEntryLine.count({ where: { accountId: params.id } });
  if (lines > 0) return errorResponse(`Cannot delete: account has ${lines} journal entries`);
  const result = await prisma.chartAccount.deleteMany({ where: { id: params.id, userId: (session.user as any).id } });
  if (result.count === 0) return errorResponse("Account not found", 404);
  return successResponse({ message: "Account deleted" });
}
