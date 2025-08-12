import React from 'react';
import { useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { buildResponseSchema } from '@shared/schemas/responseSchema';
import { api } from '../lib/api';

type Field = {
  field_key: string;
  type: string;
  label: string;
  help_text: string | null;
  required: boolean;
  order: number;
  config: any;
};

export function FillFormPage() {
  const { formId } = useParams();
  const [version, setVersion] = React.useState<number | null>(null);
  const [fields, setFields] = React.useState<Field[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    (async () => {
      try {
        const d = await api<any>(`/forms/${formId}`);
        const v = d.versions[d.versions.length - 1];
        setVersion(v.version);
        setFields(d.fieldsByVersion[v.version]);
      } catch (e) {
        setError(String(e));
      } finally {
        setLoading(false);
      }
    })();
  }, [formId]);

  const schema = React.useMemo(
    () =>
      buildResponseSchema(
        fields.map((f) => ({
          type: f.type as any,
          fieldKey: f.field_key,
          label: f.label,
          helpText: f.help_text ?? undefined,
          required: f.required,
          order: f.order,
          config: f.config,
        })),
      ),
    [fields],
  );

  const form = useForm<any>({ resolver: zodResolver(schema), defaultValues: {} });

  if (loading) return <p>Loading…</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!version) return <p>No version</p>;

  const onSubmit = form.handleSubmit(async (data) => {
    await api(`/forms/${formId}/responses`, {
      method: 'POST',
      body: JSON.stringify({ formVersion: version, data }),
    });
    alert('Submitted');
  });

  return (
    <div style={{ padding: 16 }}>
      <h2>Fill Form</h2>
      <form onSubmit={onSubmit}>
        {fields.map((f) => (
          <div key={f.field_key} style={{ marginBottom: 12 }}>
            <label>
              {f.label}
              {f.type === 'text' || f.type === 'textarea' ? (
                f.type === 'text' ? (
                  <input {...form.register(f.field_key)} />
                ) : (
                  <textarea {...form.register(f.field_key)} />
                )
              ) : f.type === 'number' ? (
                <input type="number" {...form.register(f.field_key)} />
              ) : f.type === 'date' ? (
                <input type="datetime-local" {...form.register(f.field_key)} />
              ) : f.type === 'select' ? (
                <select {...form.register(f.field_key)}>
                  {(f.config?.options ?? []).map((o: string) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              ) : f.type === 'radio' ? (
                <div>
                  {(f.config?.options ?? []).map((o: string) => (
                    <label key={o} style={{ marginRight: 8 }}>
                      <input type="radio" value={o} {...form.register(f.field_key)} /> {o}
                    </label>
                  ))}
                </div>
              ) : (
                <input type="checkbox" {...form.register(f.field_key)} />
              )}
            </label>
            {form.formState.errors[f.field_key] && (
              <div style={{ color: 'red' }}>{(form.formState.errors as any)[f.field_key]?.message}</div>
            )}
            {f.help_text && <small>{f.help_text}</small>}
          </div>
        ))}
        <button type="submit">Submit</button>
      </form>
    </div>
  );
}

