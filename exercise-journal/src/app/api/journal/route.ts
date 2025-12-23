import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { GET as authOptions } from "../auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const session = (await getServerSession(authOptions)) as (Session & { user?: { email?: string } });
  if (!session || !session.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const workouts = await prisma.workout.findMany({
      where: { user: { email: session.user.email } },
      orderBy: { date: "desc" },
      include: {
        exercises: {
          include: {
            sets: true,
          },
        },
      },
    });
    return NextResponse.json(workouts);
  } catch (e) {
    return NextResponse.json({ error: "Failed to fetch workouts", details: e }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const session = (await getServerSession(authOptions)) as (Session & { user?: { email?: string } });
  if (!session || !session.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const { id, date, exercises } = body;
    if (!id || typeof id !== "string") {
      return NextResponse.json({ error: "Workout ID required and must be a string" }, { status: 400 });
    }
    if (!date || isNaN(Date.parse(date))) {
      return NextResponse.json({ error: "Valid date required" }, { status: 400 });
    }
    if (!Array.isArray(exercises)) {
      return NextResponse.json({ error: "Exercises must be an array" }, { status: 400 });
    }
    // Update workout
    try {
      // 1. Find all exercises for this workout
      const oldExercises = await prisma.exercise.findMany({ where: { workoutId: id } });
      const oldExerciseIds = oldExercises.map(e => e.id);
      // 2. Delete all sets for these exercises
      await prisma.set.deleteMany({ where: { exerciseId: { in: oldExerciseIds } } });
      // 3. Delete all exercises for this workout
      await prisma.exercise.deleteMany({ where: { workoutId: id } });
      // 4. Update workout date and create new exercises/sets
      // Fix: convert date string to local midnight
      let workoutDate;
      if (typeof date === "string" && date.length === 10) {
        const [year, month, day] = date.split("-").map(Number);
        workoutDate = new Date(year, month - 1, day, 0, 0, 0, 0); // local midnight
      } else {
        workoutDate = new Date(date);
      }
      const updatedWorkout = await prisma.workout.update({
        where: { id },
        data: {
          date: workoutDate,
          exercises: {
            create: exercises.map((exercise: any) => ({
              name: exercise.name,
              sets: {
                create: Array.isArray(exercise.sets)
                  ? exercise.sets.map((set: any) => ({
                      reps: set.reps,
                      weight: set.weight,
                    }))
                  : [],
              },
            })),
          },
        },
        include: {
          exercises: { include: { sets: true } },
        },
      });
      return NextResponse.json(updatedWorkout);
    } catch (err: any) {
      console.error("Workout update error:", err);
      return NextResponse.json({ error: "Failed to update workout", details: err?.message || err }, { status: 500 });
    }
  } catch (e: any) {
    console.error("PUT handler error:", e);
    return NextResponse.json({ error: "Failed to update workout", details: e?.message || e }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = (await getServerSession(authOptions)) as (Session & { user?: { email?: string } });
  if (!session || !session.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const { id } = body;
    if (!id || typeof id !== "string") {
      return NextResponse.json({ error: "Workout ID required and must be a string" }, { status: 400 });
    }
    // 1. Find all exercises for this workout
    const oldExercises = await prisma.exercise.findMany({ where: { workoutId: id } });
    const oldExerciseIds = oldExercises.map(e => e.id);
    // 2. Delete all sets for these exercises
    await prisma.set.deleteMany({ where: { exerciseId: { in: oldExerciseIds } } });
    // 3. Delete all exercises for this workout
    await prisma.exercise.deleteMany({ where: { workoutId: id } });
    // 4. Delete the workout itself
    await prisma.workout.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (e: any) {
    console.error("DELETE handler error:", e);
    return NextResponse.json({ error: "Failed to delete workout", details: e?.message || e }, { status: 500 });
  }
}
