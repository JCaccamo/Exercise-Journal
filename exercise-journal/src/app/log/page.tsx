"use client";
import React from "react";
import AuthNav from "../../components/AuthNav";
import { useSession } from "next-auth/react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import TemplateSelector from "../../components/TemplateSelector";
import TemplateEditForm from "../../components/TemplateEditForm";

type SetType = { reps: number; weight: number };
type ExerciseType = { name: string; sets: SetType[] };

export default function LogExercisePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [date, setDate] = React.useState<string>("");
  const [exercises, setExercises] = React.useState<ExerciseType[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [success, setSuccess] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [editingTemplate, setEditingTemplate] = React.useState<any | null>(null);

  React.useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
    }
  }, [status, router]);
  if (status === "loading") return <div>Loading...</div>;
  if (!session) return null;

  const addExercise = () => {
    setExercises([...exercises, { name: "", sets: [{ reps: 0, weight: 0 }] }]);
  };
  const removeExercise = (idx: number) => {
    setExercises(exercises.filter((_, i) => i !== idx));
  };
  const updateExercise = (idx: number, field: keyof ExerciseType, value: any) => {
    setExercises(
      exercises.map((ex, i) =>
        i === idx ? { ...ex, [field]: value } : ex
      )
    );
  };
  const addSet = (exIdx: number) => {
    setExercises(
      exercises.map((ex, i) =>
        i === exIdx ? { ...ex, sets: [...ex.sets, { reps: 0, weight: 0 }] } : ex
      )
    );
  };
  const removeSet = (exIdx: number, setIdx: number) => {
    setExercises(
      exercises.map((ex, i) =>
        i === exIdx ? { ...ex, sets: ex.sets.filter((_, j) => j !== setIdx) } : ex
      )
    );
  };
  const updateSet = (exIdx: number, setIdx: number, field: keyof SetType, value: any) => {
    setExercises(
      exercises.map((ex, i) =>
        i === exIdx
          ? {
              ...ex,
              sets: ex.sets.map((set, j) =>
                j === setIdx ? { ...set, [field]: value } : set
              ),
            }
          : ex
      )
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);
    try {
      const res = await fetch("/api/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date, exercises }),
      });
      if (!res.ok) throw new Error("Failed to log workout");
      setSuccess(true);
      setDate("");
      setExercises([]);
    } catch (err: any) {
      setError(err.message || "Unknown error");
    } finally {
      setLoading(false);
    }
  };
  return (
    <>
      <AuthNav />
      <main className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-4">Log Workout</h1>
        <p>Here you can log a new workout entry.</p>
        <TemplateSelector
          onSelect={tpl => {
            if (!tpl) {
              setExercises([]);
              return;
            }
            // Fill exercises from template
            setExercises(
              tpl.exercises.map((ex: any) => {
                const setsCount = Number(ex.sets) > 0 ? Number(ex.sets) : 1;
                return {
                  name: ex.name,
                  sets: Array.from({ length: setsCount }, () => ({
                    reps: ex.reps,
                    weight: ex.weight,
                  })),
                };
              })
            );
          }}
          onEdit={tpl => setEditingTemplate(tpl)}
        />
        {editingTemplate && (
          <TemplateEditForm template={editingTemplate} onCancel={() => setEditingTemplate(null)} />
        )}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block font-semibold">Workout Date</label>
            <input
              type="date"
              className="border p-2 rounded max-w-xs w-full"
              value={date}
              onChange={e => setDate(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block font-semibold mb-2">Exercises</label>
            <div className="text-gray-900">
              {exercises.map((exercise, exIdx) => (
                <div key={exIdx} className="border p-4 mb-4 rounded bg-gray-50">
                  <div className="flex items-center mb-2">
                    <input
                      type="text"
                      placeholder="Exercise name"
                      className="border p-2 rounded flex-1"
                      value={exercise.name}
                      onChange={e => updateExercise(exIdx, "name", e.target.value)}
                      required
                    />
                    <button type="button" className="ml-2 text-red-500" onClick={() => removeExercise(exIdx)}>
                      Remove
                    </button>
                  </div>
                  <div>
                    <label className="font-semibold">Sets</label>
                    {exercise.sets.map((set, setIdx) => (
                      <div key={setIdx} className="mb-2">
                        <div className="text-xs text-gray-500 mb-1">Set {setIdx + 1}</div>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min={0}
                            placeholder="Reps"
                            className="border p-1 rounded w-20"
                            value={set.reps == null || set.reps === 0 ? "" : set.reps}
                            onChange={e => updateSet(exIdx, setIdx, "reps", Number(e.target.value))}
                            required
                          />
                          <input
                            type="number"
                            min={0}
                            step={0.1}
                            placeholder="Weight"
                            className="border p-1 rounded w-24"
                            value={set.weight == null || set.weight === 0 ? "" : set.weight}
                            onChange={e => updateSet(exIdx, setIdx, "weight", Number(e.target.value))}
                            required
                          />
                          <button type="button" className="text-red-500" onClick={() => removeSet(exIdx, setIdx)}>
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                    <div>
                      <button type="button" className="text-blue-500 mt-1" onClick={() => addSet(exIdx)}>
                        Add Set
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              <button type="button" className="text-blue-500" onClick={addExercise}>
                Add Exercise
              </button>
            </div>
          </div>
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
            disabled={loading}
          >
            {loading ? "Logging..." : "Log Workout"}
          </button>
          {success && <div className="text-green-600">Workout logged!</div>}
          {error && <div className="text-red-600">{error}</div>}
        </form>
      </main>
    </>
  );
}
