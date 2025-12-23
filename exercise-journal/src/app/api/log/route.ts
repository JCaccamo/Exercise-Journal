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
    const workout = await prisma.workout.create({
      data: {
        date: new Date(data.date),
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
