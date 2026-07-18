import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { successResponse, errorResponse } from "@/lib/api";

export async function GET() {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const userId = (session.user as any).id;

  const [contacts, leads, dealsAgg, products, employees, invoices, orders] = await Promise.all([
    prisma.contact.count({ where: { userId } }),
    prisma.lead.count({ where: { userId } }),
    prisma.deal.aggregate({ where: { userId }, _sum: { value: true } }),
    prisma.product.count({ where: { userId } }),
    prisma.employee.count({ where: { userId } }),
    prisma.invoice.count({ where: { userId } }),
    prisma.posOrder.count({ where: { userId } }),
  ]);

  const totalDeals = await prisma.deal.count({ where: { userId } });
  const wonDeals = await prisma.deal.count({ where: { userId, status: "WON" } });
  const winRate = totalDeals > 0 ? Math.round((wonDeals / totalDeals) * 100) : 0;

  const deals = await prisma.deal.findMany({ where: { userId }, select: { value: true, status: true } });
  const totalRevenue = deals.filter((d) => d.status === "WON").reduce((sum, d) => sum + d.value, 0);

  return successResponse({
    contacts,
    leads,
    deals: totalDeals,
    winRate,
    products,
    employees,
    invoices,
    orders,
    totalRevenue,
    pendingLeaves: 0,
  });
}
