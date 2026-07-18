import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { pipelineSchema } from "@erp/shared";
import { successResponse, errorResponse } from "@/lib/api";

export async function GET() {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);

  const pipelines = await prisma.pipeline.findMany({
    where: { userId: (session.user as any).id },
    include: { stages: { orderBy: { order: "asc" } }, _count: { select: { deals: true } } },
    orderBy: { createdAt: "desc" },
  });

  return successResponse(pipelines);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);

  try {
    const body = await req.json();
    const parsed = pipelineSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.errors[0]?.message || "Invalid input");

    if (parsed.data.isDefault) {
      await prisma.pipeline.updateMany({ where: { userId: (session.user as any).id }, data: { isDefault: false } });
    }

    const pipeline = await prisma.pipeline.create({
      data: {
        name: parsed.data.name,
        isDefault: parsed.data.isDefault,
        userId: (session.user as any).id,
        stages: { create: parsed.data.stages.map((s) => ({ name: s.name, order: s.order, color: s.color, probability: s.probability })) },
      },
      include: { stages: { orderBy: { order: "asc" } } },
    });

    return successResponse(pipeline, 201);
  } catch {
    return errorResponse("Failed to create pipeline");
  }
}
