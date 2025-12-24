import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/prisma';
import { authOptions } from '../auth/[...nextauth]/route';

// GET: List all templates for the current user
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true },
  });
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }
  const templates = await prisma.template.findMany({
    where: { userId: user.id },
    include: { exercises: true },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json(templates);
}

// POST: Create a new template
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true },
  });
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }
  const body = await req.json();
  const { name, exercises } = body;
  if (!name || !Array.isArray(exercises)) {
    return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
  }
  const template = await prisma.template.create({
    data: {
      name,
      userId: user.id,
      exercises: {
        create: exercises.map((ex: any) => ({
          name: ex.name,
          sets: ex.sets,
          reps: ex.reps,
          weight: ex.weight,
        })),
      },
    },
    include: { exercises: true },
  });
  return NextResponse.json(template, { status: 201 });
}
