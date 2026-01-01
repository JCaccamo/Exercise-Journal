import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { GET as authOptions } from "../auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

export async function PUT(req: Request) {
  const session = (await getServerSession(authOptions)) as (Session & { user?: { email?: string } });
  if (!session || !session.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { email, password } = await req.json();
  try {
    const data: any = {};
    if (email && email !== session.user.email) data.email = email;
    if (password) data.password = await bcrypt.hash(password, 10);
    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "No changes provided" }, { status: 400 });
    }
    await prisma.user.update({
      where: { email: session.user.email },
      data,
    });
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: "Failed to update account", details: e }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = (await getServerSession(authOptions)) as (Session & { user?: { email?: string } });
  if (!session || !session.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    // Delete all workouts, templates, and related data
    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    // Delete workouts and related data
    const workouts = await prisma.workout.findMany({ where: { userId: user.id } });
    for (const workout of workouts) {
      const exercises = await prisma.exercise.findMany({ where: { workoutId: workout.id } });
      const exerciseIds = exercises.map(e => e.id);
      await prisma.set.deleteMany({ where: { exerciseId: { in: exerciseIds } } });
      await prisma.exercise.deleteMany({ where: { workoutId: workout.id } });
    }
    await prisma.workout.deleteMany({ where: { userId: user.id } });

    // Delete templates and related data
    const templates = await prisma.template.findMany({ where: { userId: user.id } });
    for (const template of templates) {
      await prisma.templateExercise.deleteMany({ where: { templateId: template.id } });
    }
    await prisma.template.deleteMany({ where: { userId: user.id } });

    // Delete user
    await prisma.user.delete({ where: { id: user.id } });
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: "Failed to delete account", details: e }, { status: 500 });
  }
}
