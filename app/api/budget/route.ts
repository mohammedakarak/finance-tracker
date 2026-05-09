import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const month = Number(searchParams.get("month") || new Date().getMonth() + 1);
  const year  = Number(searchParams.get("year")  || new Date().getFullYear());

  const budgets = await prisma.budget.findMany({
    where: { userId: session.user.id, month, year },
    include: { category: true },
  });

  // Also get actual spending per category this month
  const start = new Date(year, month - 1, 1);
  const end   = new Date(year, month, 1);

  const spending = await prisma.transaction.groupBy({
    by: ["categoryId"],
    where: { userId: session.user.id, type: "EXPENSE", date: { gte: start, lt: end } },
    _sum: { amount: true },
  });

  const result = budgets.map((b) => ({
    ...b,
    spent: spending.find((s) => s.categoryId === b.categoryId)?._sum.amount || 0,
  }));

  return NextResponse.json(result);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { categoryId, amount, month, year } = await req.json();

  const budget = await prisma.budget.upsert({
    where: { userId_categoryId_month_year: { userId: session.user.id, categoryId, month, year } },
    update: { amount: Number(amount) },
    create: { userId: session.user.id, categoryId, amount: Number(amount), month, year },
    include: { category: true },
  });

  return NextResponse.json(budget, { status: 201 });
}
