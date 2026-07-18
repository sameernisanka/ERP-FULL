import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { chartAccountSchema } from "@erp/shared";
import { successResponse, errorResponse } from "@/lib/api";

export async function GET() {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const accounts = await prisma.chartAccount.findMany({
    where: { userId: (session.user as any).id },
    include: { _count: { select: { journalLines: true, children: true } } },
    orderBy: { code: "asc" },
  });
  return successResponse(accounts);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  try {
    const body = await req.json();
    const parsed = chartAccountSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.errors[0]?.message || "Invalid input");
    const existing = await prisma.chartAccount.findUnique({ where: { userId_code: { userId: (session.user as any).id, code: parsed.data.code } } });
    if (existing) return errorResponse("Account code already exists");
    const account = await prisma.chartAccount.create({
      data: { ...parsed.data, userId: (session.user as any).id, parentId: parsed.data.parentId || null },
    });
    return successResponse(account, 201);
  } catch { return errorResponse("Failed to create account"); }
}
