import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { GET as authOptions } from "../auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = (await getServerSession(authOptions)) as (Session & { user?: { email?: string } });
  if (!session || !session.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const data = await req.json();
  try {
    // Create workout and nested exercises/sets
    // Fix: convert date string to local midnight
    let workoutDate;
    if (typeof data.date === "string" && data.date.length === 10) {
      const [year, month, day] = data.date.split("-").map(Number);
      workoutDate = new Date(year, month - 1, day, 0, 0, 0, 0); // local midnight
    } else {
      workoutDate = new Date(data.date);
    }
    const workout = await prisma.workout.create({
      data: {
        date: workoutDate,
        user: { connect: { email: session.user.email } },
        exercises: {
          create: data.exercises.map((ex: any) => ({
            name: ex.name,
            sets: {
              create: ex.sets.map((set: any) => ({
                reps: set.reps,
                weight: set.weight,
              })),
            },
          })),
        },
      },
      include: { exercises: { include: { sets: true } } },
    });
    return NextResponse.json(workout);
  } catch (e) {
    return NextResponse.json({ error: "Failed to log workout", details: e }, { status: 500 });
  }
}
