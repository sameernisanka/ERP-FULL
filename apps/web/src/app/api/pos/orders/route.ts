import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { posOrderSchema } from "@erp/shared";
import { successResponse, errorResponse, paginatedResponse, getPaginationParams } from "@/lib/api";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const { page, limit, skip, sortBy, sortOrder } = getPaginationParams(new URL(req.url).searchParams);
  const sessionId = new URL(req.url).searchParams.get("sessionId") || "";

  const where: any = { userId: (session.user as any).id };
  if (sessionId) where.sessionId = sessionId;

  const [orders, total] = await Promise.all([
    prisma.posOrder.findMany({ where, skip, take: limit, orderBy: { [sortBy]: sortOrder }, include: { items: true, session: { select: { sessionNumber: true } } } }),
    prisma.posOrder.count({ where }),
  ]);
  return paginatedResponse(orders, total, page, limit);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  try {
    const body = await req.json();
    const parsed = posOrderSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.errors[0]?.message || "Invalid input");

    const posSession = await prisma.posSession.findFirst({ where: { id: parsed.data.sessionId, userId: (session.user as any).id } });
    if (!posSession) return errorResponse("Session not found");
    if (posSession.status !== "OPEN") return errorResponse("Session is closed");

    const count = await prisma.posOrder.count();
    const orderNumber = `ORD-${String(count + 1).padStart(6, "0")}`;

    const items = parsed.data.items.map((i) => ({ ...i, amount: i.quantity * i.unitPrice, productId: i.productId || null }));
    const subtotal = items.reduce((s, i) => s + i.amount, 0);
    const taxAmount = subtotal * (parsed.data.taxRate / 100);
    const total = subtotal + taxAmount - parsed.data.discount;

    const order = await prisma.posOrder.create({
      data: {
        orderNumber, sessionId: parsed.data.sessionId, customerName: parsed.data.customerName || null,
        customerEmail: parsed.data.customerEmail || null, subtotal, taxRate: parsed.data.taxRate,
        taxAmount, discount: parsed.data.discount, total, method: parsed.data.method,
        userId: (session.user as any).id,
        items: { create: items },
      },
      include: { items: true },
    });

    await prisma.posSession.update({ where: { id: parsed.data.sessionId }, data: { totalSales: { increment: total } } });

    return successResponse(order, 201);
  } catch { return errorResponse("Failed to create order"); }
}
