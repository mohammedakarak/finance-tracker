import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const month = searchParams.get("month");
  const year = searchParams.get("year");
  const type = searchParams.get("type");
  const categoryId = searchParams.get("categoryId");
  const search = searchParams.get("search");

  const where: Record<string, unknown> = { userId: session.user.id };

  if (month && year) {
    const start = new Date(Number(year), Number(month) - 1, 1);
    const end   = new Date(Number(year), Number(month), 1);
    where.date  = { gte: start, lt: end };
  }
  if (type) where.type = type;
  if (categoryId) where.categoryId = categoryId;
  if (search) where.description = { contains: search, mode: "insensitive" };

  const transactions = await prisma.transaction.findMany({
    where,
    include: { category: true },
    orderBy: { date: "desc" },
  });

  return NextResponse.json(transactions);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { amount, type, categoryId, date, description } = await req.json();

  if (!amount || !type || !categoryId || !date)
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  const transaction = await prisma.transaction.create({
    data: {
      userId: session.user.id,
      amount: Number(amount),
      type,
      categoryId,
      date: new Date(date),
      description,
    },
    include: { category: true },
  });

  return NextResponse.json(transaction, { status: 201 });
}
