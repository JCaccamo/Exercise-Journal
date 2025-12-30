"use client";
import { useEffect, useState } from 'react';
import TemplateEditForm from './TemplateEditForm';

export default function TemplateList() {
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchTemplates = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/template');
      if (!res.ok) throw new Error('Failed to fetch templates');
      const data = await res.json();
      setTemplates(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
    const handler = () => fetchTemplates();
    window.addEventListener('template-updated', handler);
    return () => window.removeEventListener('template-updated', handler);
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this template?')) return;
    try {
      const res = await fetch(`/api/template/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      window.dispatchEvent(new Event('template-updated'));
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) return <div>Loading templates...</div>;
  if (error) return <div className="text-red-600">{error}</div>;
  if (!templates.length) return <div>No templates found.</div>;

  return (
    <div>
      <h2 className="text-xl font-semibold mb-2">Your Templates</h2>
      <ul className="space-y-4">
        {templates.map((tpl) => (
          <li
            key={tpl.id}
            className="rounded p-3 shadow"
            style={{ background: 'var(--card)', color: 'var(--foreground)', border: '1px solid var(--border)' }}
          >
            {editingId === tpl.id ? (
              <TemplateEditForm template={tpl} onCancel={() => setEditingId(null)} />
            ) : (
              <>
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold">{tpl.name}</span>
                  <div className="flex gap-2">
                    <button onClick={() => setEditingId(tpl.id)} className="text-white px-3 py-1 rounded" style={{ background: 'var(--primary)' }} onMouseOver={e => (e.currentTarget.style.background = 'var(--primary-hover)')} onMouseOut={e => (e.currentTarget.style.background = 'var(--primary)')}>Edit</button>
                    <button onClick={() => handleDelete(tpl.id)} className="text-white px-3 py-1 rounded" style={{ background: 'var(--danger)' }} onMouseOver={e => (e.currentTarget.style.background = 'var(--danger-hover)')} onMouseOut={e => (e.currentTarget.style.background = 'var(--danger)')}>Delete</button>
                  </div>
                </div>
                <ul className="ml-4 list-disc">
                  {tpl.exercises.map((ex: any, idx: number) => (
                    <li key={ex.id || idx}>
                      {ex.name} — {ex.sets} sets × {ex.reps} reps @ {ex.weight}lbs
                    </li>
                  ))}
                </ul>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
