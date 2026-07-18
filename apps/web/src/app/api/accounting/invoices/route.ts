import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { invoiceSchema } from "@erp/shared";
import { successResponse, errorResponse, paginatedResponse, getPaginationParams } from "@/lib/api";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const { page, limit, skip, sortBy, sortOrder } = getPaginationParams(new URL(req.url).searchParams);
  const status = new URL(req.url).searchParams.get("status") || "";

  const where: any = { userId: (session.user as any).id };
  if (status) where.status = status;

  const [invoices, total] = await Promise.all([
    prisma.invoice.findMany({ where, skip, take: limit, orderBy: { [sortBy]: sortOrder }, include: { _count: { select: { lines: true, payments: true } } } }),
    prisma.invoice.count({ where }),
  ]);
  return paginatedResponse(invoices, total, page, limit);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  try {
    const body = await req.json();
    const parsed = invoiceSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.errors[0]?.message || "Invalid input");

    const count = await prisma.invoice.count();
    const invoiceNumber = `INV-${String(count + 1).padStart(6, "0")}`;

    const lines = parsed.data.lines.map((l) => ({ ...l, amount: l.quantity * l.unitPrice }));
    const subtotal = lines.reduce((s, l) => s + l.amount, 0);
    const taxAmount = subtotal * (parsed.data.taxRate / 100);
    const total = subtotal + taxAmount;

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber,
        customerName: parsed.data.customerName,
        customerEmail: parsed.data.customerEmail || null,
        customerAddress: parsed.data.customerAddress || null,
        date: new Date(parsed.data.date),
        dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : null,
        status: parsed.data.status,
        subtotal, taxRate: parsed.data.taxRate, taxAmount, total,
        notes: parsed.data.notes || null,
        userId: (session.user as any).id,
        lines: { create: lines },
      },
      include: { lines: true },
    });
    return successResponse(invoice, 201);
  } catch { return errorResponse("Failed to create invoice"); }
}
