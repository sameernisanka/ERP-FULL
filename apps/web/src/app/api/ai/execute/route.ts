import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { executeAiTask } from "@/lib/ai";
import { prisma } from "@/lib/db";
import { successResponse, errorResponse } from "@/lib/api";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);

  try {
    const { modelId, prompt, title } = await req.json();
    if (!modelId || !prompt) return errorResponse("Model ID and prompt are required");

    const result = await executeAiTask(modelId, prompt);

    await prisma.auditLog.create({
      data: {
        userId: (session.user as any).id,
        action: "AI_EXECUTE",
        entity: "AI_MODEL",
        entityId: modelId,
        details: { prompt: prompt.substring(0, 200), result: result.substring(0, 200) },
      },
    });

    return successResponse({ result, modelId });
  } catch (error: any) {
    return errorResponse(error.message || "AI execution failed");
  }
}
