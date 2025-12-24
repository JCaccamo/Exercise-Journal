import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/prisma';
import { authOptions } from '../../auth/[...nextauth]/route';

// GET: Get a single template by ID
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const template = await prisma.template.findUnique({
    where: { id },
    include: { exercises: true },
  });
  if (!template) {
    return NextResponse.json({ error: 'Template not found' }, { status: 404 });
  }
  return NextResponse.json(template);
}

// PUT: Update a template by ID
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const body = await req.json();
  const { name, exercises } = body;
  if (!name || !Array.isArray(exercises)) {
    return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
  }
  // Delete old exercises and recreate
  await prisma.templateExercise.deleteMany({ where: { templateId: id } });
  const template = await prisma.template.update({
    where: { id },
    data: {
      name,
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
  return NextResponse.json(template);
}

// DELETE: Delete a template by ID
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  await prisma.templateExercise.deleteMany({ where: { templateId: id } });
  await prisma.template.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
