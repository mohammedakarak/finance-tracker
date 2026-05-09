import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const data = await req.json();

  const goal = await prisma.goal.findFirst({
    where: { id: resolvedParams.id, userId: session.user.id },
  });
  if (!goal) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const updated = await prisma.goal.update({
    where: { id: resolvedParams.id },
    data: {
      ...(data.name          !== undefined && { name: data.name }),
      ...(data.targetAmount  !== undefined && { targetAmount: Number(data.targetAmount) }),
      ...(data.currentAmount !== undefined && { currentAmount: Number(data.currentAmount) }),
      ...(data.deadline      !== undefined && { deadline: data.deadline ? new Date(data.deadline) : null }),
      ...(data.color         !== undefined && { color: data.color }),
    },
  });

  return NextResponse.json(updated);
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await prisma.goal.deleteMany({ where: { id: resolvedParams.id, userId: session.user.id } });
  return NextResponse.json({ success: true });
}
