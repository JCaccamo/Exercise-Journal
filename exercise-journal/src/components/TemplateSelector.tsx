"use client";
import { useEffect, useState } from 'react';
import TemplateEditForm from './TemplateEditForm';

export default function TemplateSelector({ onSelect, onEdit }: { onSelect: (tpl: any) => void; onEdit: (tpl: any) => void }) {
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedId, setSelectedId] = useState<string>('');

  useEffect(() => {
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
    fetchTemplates();
    const handler = () => fetchTemplates();
    window.addEventListener('template-updated', handler);
    return () => window.removeEventListener('template-updated', handler);
  }, []);

  const handleSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setSelectedId(id);
    if (!id) {
      onSelect(undefined);
      return;
    }
    const tpl = templates.find(t => t.id === id);
    if (tpl) onSelect(tpl);
  };

  if (loading) return <div>Loading templates...</div>;
  if (error) return <div className="text-red-600">{error}</div>;
  if (!templates.length) return <div>No templates found.</div>;

  return (
    <div className="mb-4 py-4">
      <label className="block font-semibold mb-2">Use a Template</label>
      <div className="flex gap-2 items-center">
        <select
          value={selectedId}
          onChange={handleSelect}
          className="border rounded px-2 py-1 max-w-xs w-full"
          style={{ background: 'var(--background)', color: 'var(--foreground)', borderColor: 'var(--border)' }}
        >
          <option value="" style={{ color: 'var(--foreground)' }}>Select a template...</option>
          {templates.map(tpl => (
            <option key={tpl.id} value={tpl.id} style={{ color: 'var(--foreground)' }}>{tpl.name}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
