import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const data = await req.json();

  const tx = await prisma.transaction.findFirst({
    where: { id: resolvedParams.id, userId: session.user.id },
  });
  if (!tx) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const updated = await prisma.transaction.update({
    where: { id: resolvedParams.id },
    data: {
      ...(data.amount      && { amount: Number(data.amount) }),
      ...(data.type        && { type: data.type }),
      ...(data.categoryId  && { categoryId: data.categoryId }),
      ...(data.date        && { date: new Date(data.date) }),
      ...(data.description !== undefined && { description: data.description }),
    },
    include: { category: true },
  });

  return NextResponse.json(updated);
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const tx = await prisma.transaction.findFirst({
    where: { id: resolvedParams.id, userId: session.user.id },
  });
  if (!tx) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.transaction.delete({ where: { id: resolvedParams.id } });
  return NextResponse.json({ success: true });
}
