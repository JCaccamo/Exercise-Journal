"use client";
import { useState } from 'react';

export default function TemplateEditForm({ template, onCancel }: { template: any; onCancel: () => void }) {
  const [name, setName] = useState(template.name);
  const [exercises, setExercises] = useState(
    template.exercises.map((ex: any) => ({
      ...ex,
      sets: ex.sets == null ? '' : ex.sets.toString(),
      reps: ex.reps == null ? '' : ex.reps.toString(),
      weight: ex.weight == null ? '' : ex.weight.toString(),
    }))
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleExerciseChange = (idx: number, field: string, value: any) => {
    setExercises((prev: any) =>
      prev.map((ex: any, i: number) => (i === idx ? { ...ex, [field]: value } : ex))
    );
  };

  const addExercise = () => {
    setExercises((prev: any) => [...prev, { name: '', sets: '', reps: '', weight: '' }]);
  };

  const removeExercise = (idx: number) => {
    setExercises((prev: any) => prev.filter((_: any, i: number) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const exercisesToSend = exercises.map((ex: any) => ({
        name: ex.name,
        sets: ex.sets === '' ? null : Number(ex.sets),
        reps: ex.reps === '' ? null : Number(ex.reps),
        weight: ex.weight === '' ? null : Number(ex.weight),
      }));
      const res = await fetch(`/api/template/${template.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, exercises: exercisesToSend }),
      });
      if (!res.ok) throw new Error('Failed to update template');
      window.dispatchEvent(new Event('template-updated'));
      onCancel();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 border rounded p-4 mb-4 bg-gray-50 text-gray-900">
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
        {exercises.map((ex: any, idx: number) => (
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
              className="border rounded px-2 py-1 w-24"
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
      <div className="flex gap-2">
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded" disabled={loading}>
          {loading ? 'Saving...' : 'Save Changes'}
        </button>
        <button type="button" onClick={onCancel} className="bg-gray-400 text-white px-4 py-2 rounded">Cancel</button>
      </div>
    </form>
  );
}
