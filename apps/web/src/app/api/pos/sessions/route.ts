import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { successResponse, errorResponse } from "@/lib/api";

export async function GET() {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const posSessions = await prisma.posSession.findMany({
    where: { userId: (session.user as any).id },
    include: { _count: { select: { orders: true } } },
    orderBy: { createdAt: "desc" },
  });
  return successResponse(posSessions);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  try {
    const { openingCash } = await req.json();
    const count = await prisma.posSession.count();
    const sessionNumber = `POS-${String(count + 1).padStart(4, "0")}`;
    const posSession = await prisma.posSession.create({
      data: { sessionNumber, openingCash: openingCash || 0, userId: (session.user as any).id },
    });
    return successResponse(posSession, 201);
  } catch { return errorResponse("Failed to open session"); }
}
