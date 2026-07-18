import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { successResponse, errorResponse } from "@/lib/api";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const pipeline = await prisma.pipeline.findFirst({
    where: { id: params.id, userId: (session.user as any).id },
    include: { stages: { orderBy: { order: "asc" } }, deals: { include: { contact: true, stage: true } } },
  });
  if (!pipeline) return errorResponse("Pipeline not found", 404);
  return successResponse(pipeline);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const result = await prisma.pipeline.deleteMany({ where: { id: params.id, userId: (session.user as any).id } });
  if (result.count === 0) return errorResponse("Pipeline not found", 404);
  return successResponse({ message: "Pipeline deleted" });
}
