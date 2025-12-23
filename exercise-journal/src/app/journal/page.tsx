"use client";
import React from "react";
import AuthNav from "../../components/AuthNav";
import { useSession } from "next-auth/react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function JournalPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
    }
  }, [status, router]);
  if (status === "loading") return <div>Loading...</div>;
  if (!session) return null;
  const [workouts, setWorkouts] = React.useState<any[]>([]);
  const [loadingWorkouts, setLoadingWorkouts] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (status === "authenticated") {
      setLoadingWorkouts(true);
      fetch("/api/journal")
        .then(res => res.json())
        .then(data => {
          if (data.error) setError(data.error);
          else setWorkouts(data);
        })
        .catch(() => setError("Failed to load workouts"))
        .finally(() => setLoadingWorkouts(false));
    }
  }, [status]);

  return (
    <>
      <AuthNav />
      <main className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-4">Journal</h1>
        <p>Here you can view past workout entries.</p>
        {loadingWorkouts ? (
          <div>Loading workouts...</div>
        ) : error ? (
          <div className="text-red-600">{error}</div>
        ) : (
          <div className="space-y-6 mt-6">
            {workouts.length === 0 ? (
              <div>No workouts logged yet.</div>
            ) : (
              workouts.map((workout) => (
                <div key={workout.id} className="border rounded p-4 bg-gray-50 text-gray-900">
                  <div className="font-semibold mb-2">{new Date(workout.date).toLocaleDateString()}</div>
                  {workout.exercises.map((exercise: any) => (
                    <div key={exercise.id} className="mb-2">
                      <div className="font-medium">{exercise.name}</div>
                      <ul className="ml-4 list-disc">
                        {exercise.sets.map((set: any, idx: number) => (
                          <li key={set.id}>
                            Set {idx + 1}: {set.reps} reps @ {set.weight} lbs
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </>
  );
}
