"use client";
import React from "react";
import AuthNav from "../../components/AuthNav";
import { useSession } from "next-auth/react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function JournalPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  // All hooks must be called unconditionally and in the same order
  const [workouts, setWorkouts] = React.useState<any[]>([]);
  const [loadingWorkouts, setLoadingWorkouts] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [editingWorkoutId, setEditingWorkoutId] = React.useState<string | null>(null);
  const [editFormData, setEditFormData] = React.useState<any>(null);
  const [expandedWorkoutId, setExpandedWorkoutId] = React.useState<string | null>(null);
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
    }
  }, [status, router]);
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
  if (status === "loading") return <div>Loading...</div>;
  if (!session) return null;

  return (
    <>
      <AuthNav />
      <main className="container mx-auto p-4" style={{ background: 'var(--background)', color: 'var(--foreground)' }}>
        <h1 className="text-2xl font-bold mb-4">Journal</h1>
        <p>Here you can view past workout entries.</p>
        {loadingWorkouts ? (
          <div>Loading workouts...</div>
        ) : error ? (
          <div style={{ color: 'var(--danger)' }}>{error}</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mt-6">
            {workouts.length === 0 ? (
              <div>No workouts logged yet.</div>
            ) : (
              workouts.map((workout) => {
                const isExpanded = expandedWorkoutId === workout.id;
                return (
                  <div
                    key={workout.id}
                    className={`rounded p-4 mb-4 transition-all duration-200 cursor-pointer shadow-md ${isExpanded ? 'shadow-lg' : 'hover:shadow-lg'} max-w-xl`}
                    style={{ background: 'var(--card)', color: 'var(--foreground)', border: '1px solid var(--border)' }}
                    onClick={() => setExpandedWorkoutId(isExpanded ? null : workout.id)}
                  >
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-semibold">{
                        (() => {
                          const d = new Date(workout.date);
                          // Display as MM-DD-YYYY
                          return `${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}-${d.getFullYear()}`;
                        })()
                      }</span>
                      {isExpanded && (
                        <div className="flex gap-2" onClick={e => e.stopPropagation()}>
                          <button
                            className="px-2 py-1 text-sm text-white rounded font-semibold"
                            style={{ background: 'var(--primary)' }}
                            onMouseOver={e => (e.currentTarget.style.background = 'var(--primary-hover)')}
                            onMouseOut={e => (e.currentTarget.style.background = 'var(--primary)')}
                            onClick={() => {
                              setEditingWorkoutId(workout.id);
                              setEditFormData(JSON.parse(JSON.stringify(workout)));
                            }}
                          >
                            Edit
                          </button>
                          <button
                            className="px-2 py-1 text-sm text-white rounded font-semibold"
                            style={{ background: 'var(--danger)' }}
                            onMouseOver={e => (e.currentTarget.style.background = 'var(--danger-hover)')}
                            onMouseOut={e => (e.currentTarget.style.background = 'var(--danger)')}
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
                      )}
                    </div>
                    {isExpanded && (
                      <>
                        {workout.exercises.map((exercise: any, exerciseIdx: number) => (
                          <div key={exercise.id} className="mb-2">
                            <div className="font-medium" style={{ color: 'var(--foreground)' }}>{exercise.name}</div>
                            <ul className="ml-4 list-disc">
                              {exercise.sets.map((set: any, idx: number) => (
                                <li key={set.id} style={{ color: 'var(--foreground)' }}>
                                  Set {idx + 1}: {set.reps} reps @ {set.weight} lbs
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                        {editingWorkoutId === workout.id && editFormData && (
                          <form
                            className="mt-4 p-4 rounded shadow-inner border border-[var(--border)]"
                            style={{ background: 'var(--card-inset)', color: 'var(--foreground)', boxShadow: 'inset 0 2px 8px 0 rgba(0,0,0,0.08)' }}
                            onClick={e => e.stopPropagation()}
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
                            <label className="block mb-2" style={{ color: 'var(--foreground)' }}>
                              Date:
                              <input
                                type="date"
                                className="ml-2 border rounded px-2 py-1"
                                style={{ background: 'var(--background)', color: 'var(--foreground)', borderColor: 'var(--border)' }}
                                value={editFormData.date.slice(0, 10)}
                                onChange={e => setEditFormData({ ...editFormData, date: e.target.value })}
                              />
                            </label>
                            {editFormData.exercises.map((exercise: any, exerciseIdx: number) => (
                              <div key={exercise.id} className="mb-4">
                                <label className="block font-medium mb-1" style={{ color: 'var(--foreground)' }}>
                                  Exercise Name:
                                  <input
                                    type="text"
                                    className="ml-2 border rounded px-2 py-1"
                                    style={{ background: 'var(--background)', color: 'var(--foreground)', borderColor: 'var(--border)' }}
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
                                    <span style={{ color: 'var(--foreground)' }}>Set {setIdx + 1}:</span>
                                    <input
                                      type="number"
                                      className="border rounded px-2 py-1 w-16"
                                      style={{ background: 'var(--background)', color: 'var(--foreground)', borderColor: 'var(--border)' }}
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
                                      style={{ background: 'var(--background)', color: 'var(--foreground)', borderColor: 'var(--border)' }}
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
                              <button type="submit" className="px-3 py-1 text-white rounded font-semibold" style={{ background: 'var(--primary)' }} onMouseOver={e => (e.currentTarget.style.background = 'var(--primary-hover)')} onMouseOut={e => (e.currentTarget.style.background = 'var(--primary)')}>Save</button>
                              <button type="button" className="px-3 py-1 rounded font-semibold" style={{ background: 'var(--border)', color: 'var(--foreground)' }} onClick={() => setEditingWorkoutId(null)}>Cancel</button>
                            </div>
                          </form>
                        )}
                      </>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </main>
    </>
  );
}
