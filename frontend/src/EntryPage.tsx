import { FormEvent, useState } from 'react';

export type EntryField = {
  name: string;
  label: string;
  type?: 'text' | 'email' | 'number' | 'date' | 'select' | 'textarea';
  required?: boolean;
  options?: string[];
  placeholder?: string;
  defaultValue?: string;
};

type EntryRecord = Record<string, unknown> & { id: string };

type EntryPageProps = {
  title: string;
  description: string;
  fields: EntryField[];
  records: EntryRecord[];
  listTitle: string;
  emptyText: string;
  onSubmit: (values: Record<string, unknown>) => Promise<void>;
};

export default function EntryPage({ title, description, fields, records, listTitle, emptyText, onSubmit }: EntryPageProps) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const values = Object.fromEntries(fields.map(field => {
      const value = String(formData.get(field.name) || '');
      return [field.name, field.type === 'number' && value ? Number(value) : value];
    }).filter(([, value]) => value !== ''));
    setSaving(true);
    setError('');
    try {
      await onSubmit(values);
      form.reset();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to save this entry.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(300px,0.8fr)_minmax(0,1.2fr)]">
      <section className="h-fit rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-[#14213D]">{title}</h2>
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          {fields.map(field => (
            <label key={field.name} className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700">{field.label}</span>
              {field.type === 'textarea' ? (
                <textarea required={field.required !== false} name={field.name} defaultValue={field.defaultValue} placeholder={field.placeholder} rows={3} className="w-full resize-y rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100" />
              ) : field.type === 'select' ? (
                <select required={field.required !== false} name={field.name} defaultValue={field.defaultValue || ''} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100">
                  <option value="" disabled>Select {field.label.toLowerCase()}</option>
                  {field.options?.map(option => <option key={option} value={option}>{option}</option>)}
                </select>
              ) : (
                <input required={field.required !== false} name={field.name} type={field.type || 'text'} defaultValue={field.defaultValue} placeholder={field.placeholder} min={field.type === 'number' ? '0' : undefined} step={field.type === 'number' ? 'any' : undefined} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100" />
              )}
            </label>
          ))}
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button disabled={saving} type="submit" className="w-full rounded-lg bg-[#16A34A] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#15803D] disabled:cursor-wait disabled:opacity-60">
            {saving ? 'Saving…' : 'Save to workspace'}
          </button>
        </form>
      </section>

      <section className="min-w-0 rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="font-semibold text-[#14213D]">{listTitle}</h2>
          <span className="text-xs tabular-nums text-slate-500">{records.length} records</span>
        </div>
        {records.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-slate-500">{emptyText}</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {records.map(record => {
              const heading = String(record.title || record.name || record.item || 'Workspace entry');
              const detail = String(record.message || record.description || record.objectives || record.location || record.district || '');
              const status = String(record.status || record.proof || 'Saved');
              const metadata = Object.entries(record)
                .filter(([key, value]) => !['id', 'title', 'name', 'item', 'message', 'description', 'objectives', 'location', 'district', 'status', 'proof', 'createdAt', 'updatedAt'].includes(key) && value !== '' && value !== null && value !== undefined)
                .slice(0, 3)
                .map(([key, value]) => `${key.replace(/[A-Z]/g, letter => ` ${letter.toLowerCase()}`)}: ${Array.isArray(value) ? value.join(', ') : String(value)}`);
              return (
                <article key={record.id} className="flex items-start justify-between gap-4 px-5 py-4">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-slate-800">{heading}</h3>
                    {detail && <p className="mt-1 line-clamp-2 text-sm text-slate-500">{detail}</p>}
                    {metadata.length > 0 && <p className="mt-2 text-xs text-slate-500">{metadata.join(' · ')}</p>}
                  </div>
                  <span className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-600">{status}</span>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}