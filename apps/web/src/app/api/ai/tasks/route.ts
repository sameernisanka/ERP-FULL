import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { executeAiTask } from "@/lib/ai";
import { prisma } from "@/lib/db";
import { successResponse, errorResponse } from "@/lib/api";
import { aiTaskSchema } from "@erp/shared";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);

  try {
    const body = await req.json();
    const parsed = aiTaskSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.errors[0]?.message || "Invalid input");

    const result = await executeAiTask(parsed.data.model, parsed.data.prompt);

    await prisma.auditLog.create({
      data: {
        userId: (session.user as any).id,
        action: "AI_TASK",
        entity: "AI_TASK",
        details: { title: parsed.data.title, model: parsed.data.model, result: result.substring(0, 200) },
      },
    });

    return successResponse({ result, task: parsed.data }, 201);
  } catch (error: any) {
    return errorResponse(error.message || "Task execution failed");
  }
}

export async function GET() {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);

  const logs = await prisma.auditLog.findMany({
    where: { userId: (session.user as any).id, action: "AI_TASK" },
    take: 20,
    orderBy: { createdAt: "desc" },
  });

  return successResponse(logs);
}
