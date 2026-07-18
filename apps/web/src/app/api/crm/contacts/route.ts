import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { contactSchema } from "@erp/shared";
import { successResponse, errorResponse, paginatedResponse, getPaginationParams } from "@/lib/api";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);

  const { searchParams } = new URL(req.url);
  const { page, limit, skip, sortBy, sortOrder } = getPaginationParams(searchParams);
  const search = searchParams.get("search") || "";

  const where: any = { userId: (session.user as any).id };
  if (search) {
    where.OR = [
      { firstName: { contains: search, mode: "insensitive" } },
      { lastName: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
      { company: { contains: search, mode: "insensitive" } },
    ];
  }

  const [contacts, total] = await Promise.all([
    prisma.contact.findMany({ where, skip, take: limit, orderBy: { [sortBy]: sortOrder }, include: { _count: { select: { deals: true, activities: true } } } }),
    prisma.contact.count({ where }),
  ]);

  return paginatedResponse(contacts, total, page, limit);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return errorResponse("Unauthorized", 401);

  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.errors[0]?.message || "Invalid input");

    const contact = await prisma.contact.create({
      data: { ...parsed.data, userId: (session.user as any).id },
    });

    return successResponse(contact, 201);
  } catch (error) {
    return errorResponse("Failed to create contact");
  }
}
