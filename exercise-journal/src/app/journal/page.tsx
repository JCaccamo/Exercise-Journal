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
  const [editingWorkoutId, setEditingWorkoutId] = React.useState<string | null>(null);
  const [editFormData, setEditFormData] = React.useState<any>(null);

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
                <div key={workout.id} className="border rounded p-4 bg-gray-50 text-gray-900 mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold">{
                      (() => {
                        const d = new Date(workout.date);
                        // Display as MM-DD-YYYY
                        return `${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}-${d.getFullYear()}`;
                      })()
                    }</span>
                    <div className="flex gap-2">
                      <button
                        className="px-2 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
                        onClick={() => {
                          setEditingWorkoutId(workout.id);
                          setEditFormData(JSON.parse(JSON.stringify(workout)));
                        }}
                      >
                        Edit
                      </button>
                      <button
                        className="px-2 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600"
                        onClick={async () => {
                          if (!window.confirm("Are you sure you want to delete this workout?")) return;
                          setError(null);
                          try {
                            const res = await fetch("/api/journal", {
                              method: "DELETE",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ id: workout.id }),
                            });
                            if (!res.ok) {
                              const err = await res.json();
                              setError(err.error || "Failed to delete workout");
                              return;
                            }
                            setLoadingWorkouts(true);
                            fetch("/api/journal")
                              .then(res => res.json())
                              .then(data => {
                                if (data.error) setError(data.error);
                                else setWorkouts(data);
                              })
                              .catch(() => setError("Failed to load workouts"))
                              .finally(() => setLoadingWorkouts(false));
                          } catch (err) {
                            setError("Failed to delete workout");
                          }
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  {workout.exercises.map((exercise: any, exerciseIdx: number) => (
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
                  {editingWorkoutId === workout.id && editFormData && (
                    <form
                      className="mt-4 p-4 border rounded bg-white"
                      onSubmit={async e => {
                        e.preventDefault();
                        setError(null);
                        try {
                          const res = await fetch("/api/journal", {
                            method: "PUT",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              id: editFormData.id,
                              date: editFormData.date,
                              exercises: editFormData.exercises,
                            }),
                          });
                          if (!res.ok) {
                            const err = await res.json();
                            setError(err.error || "Failed to update workout");
                            return;
                          }
                          // Refresh workouts list
                          setLoadingWorkouts(true);
                          fetch("/api/journal")
                            .then(res => res.json())
                            .then(data => {
                              if (data.error) setError(data.error);
                              else setWorkouts(data);
                            })
                            .catch(() => setError("Failed to load workouts"))
                            .finally(() => setLoadingWorkouts(false));
                          setEditingWorkoutId(null);
                        } catch (err) {
                          setError("Failed to update workout");
                        }
                      }}
                    >
                      <h2 className="font-bold mb-2">Edit Workout</h2>
                      <label className="block mb-2">
                        Date:
                        <input
                          type="date"
                          className="ml-2 border rounded px-2 py-1"
                          value={editFormData.date.slice(0, 10)}
                          onChange={e => setEditFormData({ ...editFormData, date: e.target.value })}
                        />
                      </label>
                      {editFormData.exercises.map((exercise: any, exerciseIdx: number) => (
                        <div key={exercise.id} className="mb-4">
                          <label className="block font-medium mb-1">
                            Exercise Name:
                            <input
                              type="text"
                              className="ml-2 border rounded px-2 py-1"
                              value={exercise.name}
                              onChange={e => {
                                const newExercises = [...editFormData.exercises];
                                newExercises[exerciseIdx].name = e.target.value;
                                setEditFormData({ ...editFormData, exercises: newExercises });
                              }}
                            />
                          </label>
                          {exercise.sets.map((set: any, setIdx: number) => (
                            <div key={set.id} className="flex gap-2 mb-1">
                              <span>Set {setIdx + 1}:</span>
                              <input
                                type="number"
                                className="border rounded px-2 py-1 w-16"
                                value={set.reps}
                                min={1}
                                onChange={e => {
                                  const newExercises = [...editFormData.exercises];
                                  newExercises[exerciseIdx].sets[setIdx].reps = Number(e.target.value);
                                  setEditFormData({ ...editFormData, exercises: newExercises });
                                }}
                                placeholder="Reps"
                              />
                              <input
                                type="number"
                                className="border rounded px-2 py-1 w-20"
                                value={set.weight}
                                min={0}
                                onChange={e => {
                                  const newExercises = [...editFormData.exercises];
                                  newExercises[exerciseIdx].sets[setIdx].weight = Number(e.target.value);
                                  setEditFormData({ ...editFormData, exercises: newExercises });
                                }}
                                placeholder="Weight (lbs)"
                              />
                            </div>
                          ))}
                        </div>
                      ))}
                      <div className="flex gap-2 mt-2">
                        <button type="submit" className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600">Save</button>
                        <button type="button" className="px-3 py-1 bg-gray-300 text-gray-700 rounded hover:bg-gray-400" onClick={() => setEditingWorkoutId(null)}>Cancel</button>
                      </div>
                    </form>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </>
  );
}
