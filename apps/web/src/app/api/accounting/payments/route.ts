import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { paymentSchema } from "@erp/shared";
import { successResponse, errorResponse, paginatedResponse, getPaginationParams } from "@/lib/api";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const { page, limit, skip, sortBy, sortOrder } = getPaginationParams(new URL(req.url).searchParams);
  const invoiceId = new URL(req.url).searchParams.get("invoiceId") || "";

  const where: any = { userId: (session.user as any).id };
  if (invoiceId) where.invoiceId = invoiceId;

  const [payments, total] = await Promise.all([
    prisma.payment.findMany({ where, skip, take: limit, orderBy: { [sortBy]: sortOrder }, include: { invoice: { select: { invoiceNumber: true, customerName: true } } } }),
    prisma.payment.count({ where }),
  ]);
  return paginatedResponse(payments, total, page, limit);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  try {
    const body = await req.json();
    const parsed = paymentSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.errors[0]?.message || "Invalid input");

    const payment = await prisma.payment.create({
      data: { ...parsed.data, userId: (session.user as any).id, date: new Date(parsed.data.date), invoiceId: parsed.data.invoiceId || null },
    });

    if (parsed.data.invoiceId) {
      const invoicePayments = await prisma.payment.aggregate({ where: { invoiceId: parsed.data.invoiceId }, _sum: { amount: true } });
      const invoice = await prisma.invoice.findUnique({ where: { id: parsed.data.invoiceId }, select: { total: true } });
      if (invoice && invoicePayments._sum.amount && invoicePayments._sum.amount >= invoice.total) {
        await prisma.invoice.update({ where: { id: parsed.data.invoiceId }, data: { status: "PAID" } });
      }
    }

    return successResponse(payment, 201);
  } catch { return errorResponse("Failed to record payment"); }
}
