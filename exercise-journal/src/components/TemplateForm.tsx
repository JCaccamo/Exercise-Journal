"use client";
import { useState } from 'react';

export default function TemplateForm() {
  const [name, setName] = useState('');
  const [exercises, setExercises] = useState([
    { name: '', sets: '', reps: '', weight: '' },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleExerciseChange = (idx: number, field: string, value: any) => {
    setExercises((prev) =>
      prev.map((ex, i) => (i === idx ? { ...ex, [field]: value } : ex))
    );
  };

  const addExercise = () => {
    setExercises((prev) => [...prev, { name: '', sets: '', reps: '', weight: '' }]);
  };

  const removeExercise = (idx: number) => {
    setExercises((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      // Convert sets, reps, and weight to numbers
      const exercisesToSend = exercises.map((ex) => ({
        ...ex,
        sets: ex.sets === '' ? null : Number(ex.sets),
        reps: ex.reps === '' ? null : Number(ex.reps),
        weight: ex.weight === '' ? null : Number(ex.weight),
      }));
      const res = await fetch('/api/template', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, exercises: exercisesToSend }),
      });
      if (!res.ok) throw new Error('Failed to create template');
      setName('');
      setExercises([{ name: '', sets: '', reps: '', weight: '' }]);
      window.dispatchEvent(new Event('template-updated'));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block font-medium">Template Name</label>
        <input
          className="border rounded px-2 py-1 w-full"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>
      <div>
        <label className="block font-medium mb-2">Exercises</label>
        {exercises.map((ex, idx) => (
          <div key={idx} className="flex gap-2 mb-2 items-center">
            <input
              className="border rounded px-2 py-1 flex-1"
              placeholder="Exercise name"
              value={ex.name}
              onChange={(e) => handleExerciseChange(idx, 'name', e.target.value)}
              required
            />
            <input
              type="number"
              className="border rounded px-2 py-1 w-16"
              placeholder="sets"
              value={ex.sets}
              min={1}
              onChange={(e) => handleExerciseChange(idx, 'sets', e.target.value)}
            />
            <input
              type="number"
              className="border rounded px-2 py-1 w-16"
              placeholder="reps"
              value={ex.reps}
              min={1}
              onChange={(e) => handleExerciseChange(idx, 'reps', e.target.value)}
            />
            <input
              type="number"
              className="border rounded px-2 py-1 w-20"
              placeholder="weight"
              value={ex.weight}
              min={0}
              onChange={(e) => handleExerciseChange(idx, 'weight', e.target.value)}
            />
            {exercises.length > 1 && (
              <button type="button" onClick={() => removeExercise(idx)} className="text-red-500">✕</button>
            )}
          </div>
        ))}
        <button type="button" onClick={addExercise} className="text-blue-600 mt-2">+ Add Exercise</button>
      </div>
      {error && <div className="text-red-600">{error}</div>}
      <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded" disabled={loading}>
        {loading ? 'Saving...' : 'Save Template'}
      </button>
    </form>
  );
}
