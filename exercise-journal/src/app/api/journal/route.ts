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
