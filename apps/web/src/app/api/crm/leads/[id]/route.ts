import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { leadSchema } from "@erp/shared";
import { successResponse, errorResponse } from "@/lib/api";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const lead = await prisma.lead.findFirst({ where: { id: params.id, userId: (session.user as any).id }, include: { activities: true, notes: true } });
  if (!lead) return errorResponse("Lead not found", 404);
  return successResponse(lead);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  try {
    const body = await req.json();
    const parsed = leadSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.errors[0]?.message || "Invalid input");
    const result = await prisma.lead.updateMany({ where: { id: params.id, userId: (session.user as any).id }, data: parsed.data });
    if (result.count === 0) return errorResponse("Lead not found", 404);
    return successResponse({ message: "Lead updated" });
  } catch { return errorResponse("Failed to update lead"); }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const result = await prisma.lead.deleteMany({ where: { id: params.id, userId: (session.user as any).id } });
  if (result.count === 0) return errorResponse("Lead not found", 404);
  return successResponse({ message: "Lead deleted" });
}
