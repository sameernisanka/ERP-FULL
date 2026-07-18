import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { successResponse, errorResponse } from "@/lib/api";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const invoice = await prisma.invoice.findFirst({
    where: { id: params.id, userId: (session.user as any).id },
    include: { lines: true, payments: true },
  });
  if (!invoice) return errorResponse("Invoice not found", 404);
  return successResponse(invoice);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  try {
    const { status } = await req.json();
    const result = await prisma.invoice.updateMany({ where: { id: params.id, userId: (session.user as any).id }, data: { status } });
    if (result.count === 0) return errorResponse("Invoice not found", 404);
    return successResponse({ message: `Invoice ${status.toLowerCase()}` });
  } catch { return errorResponse("Failed to update invoice"); }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const invoice = await prisma.invoice.findFirst({ where: { id: params.id, userId: (session.user as any).id }, select: { status: true } });
  if (invoice && invoice.status === "PAID") return errorResponse("Cannot delete a paid invoice");
  const result = await prisma.invoice.deleteMany({ where: { id: params.id, userId: (session.user as any).id } });
  if (result.count === 0) return errorResponse("Invoice not found", 404);
  return successResponse({ message: "Invoice deleted" });
}
