import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { successResponse, errorResponse } from "@/lib/api";
import crypto from "crypto";

export async function GET() {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);

  const keys = await prisma.apiKey.findMany({
    where: { userId: (session.user as any).id },
    select: { id: true, name: true, key: true, lastUsed: true, isActive: true, createdAt: true },
  });
  return successResponse(keys);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);

  const { name } = await req.json();
  if (!name) return errorResponse("Name is required");

  const key = `erp_${crypto.randomBytes(32).toString("hex")}`;

  const apiKey = await prisma.apiKey.create({
    data: { name, key, userId: (session.user as any).id },
  });

  return successResponse({ id: apiKey.id, name: apiKey.name, key: apiKey.key }, 201);
}
