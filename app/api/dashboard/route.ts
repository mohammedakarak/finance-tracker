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

  const start = new Date(year, month - 1, 1);
  const end   = new Date(year, month, 1);

  const [incomeAgg, expenseAgg, recentTx, categorySpending, goals, monthlyTrend] =
    await Promise.all([
      prisma.transaction.aggregate({
        where: { userId: session.user.id, type: "INCOME", date: { gte: start, lt: end } },
        _sum: { amount: true },
      }),
      prisma.transaction.aggregate({
        where: { userId: session.user.id, type: "EXPENSE", date: { gte: start, lt: end } },
        _sum: { amount: true },
      }),
      prisma.transaction.findMany({
        where: { userId: session.user.id },
        include: { category: true },
        orderBy: { date: "desc" },
        take: 5,
      }),
      prisma.transaction.groupBy({
        by: ["categoryId"],
        where: { userId: session.user.id, type: "EXPENSE", date: { gte: start, lt: end } },
        _sum: { amount: true },
      }),
      prisma.goal.findMany({ where: { userId: session.user.id }, orderBy: { createdAt: "desc" } }),
      // Last 6 months trend
      prisma.$queryRaw<{ month: number; year: number; income: number; expenses: number }[]>`
        SELECT
          EXTRACT(MONTH FROM date)::int AS month,
          EXTRACT(YEAR  FROM date)::int AS year,
          SUM(CASE WHEN type = 'INCOME'  THEN amount ELSE 0 END) AS income,
          SUM(CASE WHEN type = 'EXPENSE' THEN amount ELSE 0 END) AS expenses
        FROM "Transaction"
        WHERE "userId" = ${session.user.id}
          AND date >= ${new Date(year, month - 7, 1)}
        GROUP BY year, month
        ORDER BY year, month
      `,
    ]);

  // Enrich category spending with names
  const categoryIds = categorySpending.map((c) => c.categoryId);
  const categories = await prisma.category.findMany({
    where: { id: { in: categoryIds } },
  });

  const categoryBreakdown = categorySpending.map((cs) => ({
    ...categories.find((c) => c.id === cs.categoryId),
    totalSpent: cs._sum.amount || 0,
  }));

  return NextResponse.json({
    monthlyIncome:    incomeAgg._sum.amount  || 0,
    monthlyExpenses:  expenseAgg._sum.amount || 0,
    netBalance:       (incomeAgg._sum.amount || 0) - (expenseAgg._sum.amount || 0),
    recentTransactions: recentTx,
    categoryBreakdown,
    monthlyTrend: monthlyTrend.map((m) => ({
      ...m,
      income:   Number(m.income),
      expenses: Number(m.expenses),
      net:      Number(m.income) - Number(m.expenses),
    })),
    goals: goals.map((g) => ({
      ...g,
      percentage: Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100)),
    })),
  });
}
