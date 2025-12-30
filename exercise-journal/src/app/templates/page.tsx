import AuthNav from '@/components/AuthNav';
import TemplateList from '@/components/TemplateList';
import TemplateForm from '@/components/TemplateForm';

export default function TemplatesPage() {
  return (
    <>
      <AuthNav />
      <main
        className="max-w-2xl mx-auto p-4"
        style={{ background: 'var(--background)', color: 'var(--foreground)' }}
      >
        <h1 className="text-2xl font-bold mb-4">Workout Templates</h1>
        <TemplateForm />
        <hr className="my-6" style={{ borderColor: 'var(--border)' }} />
        <TemplateList />
      </main>
    </>
  );
}
