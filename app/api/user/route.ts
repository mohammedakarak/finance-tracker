import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { FinancialModel } from "@prisma/client";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, image: true, monthlyIncome: true, financialModel: true, currency: true, createdAt: true },
  });

  return NextResponse.json(user);
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const data = await req.json();

  // If changing financial model, log history
  if (data.financialModel) {
    const current = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { financialModel: true },
    });

    if (current && current.financialModel !== data.financialModel) {
      await prisma.modelHistory.create({
        data: {
          userId: session.user.id,
          previousModel: current.financialModel,
          newModel: data.financialModel as FinancialModel,
        },
      });
    }
  }

  const updated = await prisma.user.update({
    where: { id: session.user.id },
    data: {
      ...(data.name          !== undefined && { name: data.name }),
      ...(data.monthlyIncome !== undefined && { monthlyIncome: Number(data.monthlyIncome) }),
      ...(data.financialModel !== undefined && { financialModel: data.financialModel }),
      ...(data.currency      !== undefined && { currency: data.currency }),
    },
    select: { id: true, name: true, email: true, monthlyIncome: true, financialModel: true, currency: true },
  });

  return NextResponse.json(updated);
}
