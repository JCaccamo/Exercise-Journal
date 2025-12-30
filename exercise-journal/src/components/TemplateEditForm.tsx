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
    <form onSubmit={handleSubmit} className="space-y-4 rounded p-4 mt-2 mb-2 shadow-inner border border-[var(--border)]" style={{ background: 'var(--card-inset)', color: 'var(--foreground)', boxShadow: 'inset 0 2px 8px 0 rgba(0,0,0,0.08)' }}>
      <div>
        <label className="block font-medium">Template Name</label>
        <input
          className="border rounded px-2 py-1 w-full"
          style={{ background: 'var(--background)', color: 'var(--foreground)', borderColor: 'var(--border)' }}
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
              style={{ background: 'var(--background)', color: 'var(--foreground)', borderColor: 'var(--border)' }}
              placeholder="Exercise name"
              value={ex.name}
              onChange={(e) => handleExerciseChange(idx, 'name', e.target.value)}
              required
            />
            <input
              type="number"
              className="border rounded px-2 py-1 w-16"
              style={{ background: 'var(--background)', color: 'var(--foreground)', borderColor: 'var(--border)' }}
              placeholder="sets"
              value={ex.sets}
              min={1}
              onChange={(e) => handleExerciseChange(idx, 'sets', e.target.value)}
            />
            <input
              type="number"
              className="border rounded px-2 py-1 w-16"
              style={{ background: 'var(--background)', color: 'var(--foreground)', borderColor: 'var(--border)' }}
              placeholder="reps"
              value={ex.reps}
              min={1}
              onChange={(e) => handleExerciseChange(idx, 'reps', e.target.value)}
            />
            <input
              type="number"
              className="border rounded px-2 py-1 w-24"
              style={{ background: 'var(--background)', color: 'var(--foreground)', borderColor: 'var(--border)' }}
              placeholder="weight"
              value={ex.weight}
              min={0}
              onChange={(e) => handleExerciseChange(idx, 'weight', e.target.value)}
            />
            {exercises.length > 1 && (
              <button type="button" onClick={() => removeExercise(idx)} className="text-white px-2 rounded" style={{ background: 'var(--danger)' }} onMouseOver={e => (e.currentTarget.style.background = 'var(--danger-hover)')} onMouseOut={e => (e.currentTarget.style.background = 'var(--danger)')}>✕</button>
            )}
          </div>
        ))}
        <button type="button" onClick={addExercise} className="text-white mt-2 px-3 py-1 rounded" style={{ background: 'var(--primary)' }} onMouseOver={e => (e.currentTarget.style.background = 'var(--primary-hover)')} onMouseOut={e => (e.currentTarget.style.background = 'var(--primary)')}>+ Add Exercise</button>
      </div>
      {error && <div style={{ color: 'var(--danger)' }}>{error}</div>}
      <div className="flex gap-2">
        <button type="submit" className="text-white px-4 py-2 rounded font-semibold" style={{ background: 'var(--primary)' }} onMouseOver={e => (e.currentTarget.style.background = 'var(--primary-hover)')} onMouseOut={e => (e.currentTarget.style.background = 'var(--primary)')} disabled={loading}>
          {loading ? 'Saving...' : 'Save Changes'}
        </button>
        <button type="button" onClick={onCancel} className="text-white px-4 py-2 rounded font-semibold" style={{ background: 'var(--border)', color: 'var(--foreground)' }}>Cancel</button>
      </div>
    </form>
  );
}
