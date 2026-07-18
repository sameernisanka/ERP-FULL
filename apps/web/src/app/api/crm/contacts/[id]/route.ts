import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { contactSchema } from "@erp/shared";
import { successResponse, errorResponse } from "@/lib/api";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);

  const contact = await prisma.contact.findFirst({
    where: { id: params.id, userId: (session.user as any).id },
    include: { deals: true, activities: true, notes: true },
  });
  if (!contact) return errorResponse("Contact not found", 404);
  return successResponse(contact);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);

  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.errors[0]?.message || "Invalid input");

    const contact = await prisma.contact.updateMany({
      where: { id: params.id, userId: (session.user as any).id },
      data: parsed.data,
    });
    if (contact.count === 0) return errorResponse("Contact not found", 404);
    return successResponse({ message: "Contact updated" });
  } catch {
    return errorResponse("Failed to update contact");
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);

  const contact = await prisma.contact.deleteMany({
    where: { id: params.id, userId: (session.user as any).id },
  });
  if (contact.count === 0) return errorResponse("Contact not found", 404);
  return successResponse({ message: "Contact deleted" });
}
