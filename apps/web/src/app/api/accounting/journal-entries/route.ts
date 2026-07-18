import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { journalEntrySchema } from "@erp/shared";
import { successResponse, errorResponse, paginatedResponse, getPaginationParams } from "@/lib/api";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  const { page, limit, skip, sortBy, sortOrder } = getPaginationParams(new URL(req.url).searchParams);

  const [entries, total] = await Promise.all([
    prisma.journalEntry.findMany({
      where: { userId: (session.user as any).id },
      skip, take: limit, orderBy: { [sortBy]: sortOrder },
      include: { lines: { include: { account: { select: { code: true, name: true } } } } },
    }),
    prisma.journalEntry.count({ where: { userId: (session.user as any).id } }),
  ]);
  return paginatedResponse(entries, total, page, limit);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);
  try {
    const body = await req.json();
    const parsed = journalEntrySchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.errors[0]?.message || "Invalid input");

    const count = await prisma.journalEntry.count();
    const entryNumber = `JE-${String(count + 1).padStart(6, "0")}`;

    const entry = await prisma.journalEntry.create({
      data: {
        entryNumber,
        date: new Date(parsed.data.date),
        description: parsed.data.description,
        reference: parsed.data.reference || null,
        userId: (session.user as any).id,
        lines: { create: parsed.data.lines.map((l) => ({ accountId: l.accountId, debit: l.debit, credit: l.credit, description: l.description })) },
      },
      include: { lines: { include: { account: { select: { code: true, name: true } } } } },
    });
    return successResponse(entry, 201);
  } catch { return errorResponse("Failed to create journal entry"); }
}
