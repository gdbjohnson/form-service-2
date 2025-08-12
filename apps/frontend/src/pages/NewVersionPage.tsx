import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { zField, zFormVersionPayload } from '@shared/schemas/form';
import { api } from '../lib/api';

const FieldTypeOptions = ['text', 'textarea', 'number', 'date', 'select', 'radio', 'checkbox'] as const;

type FieldInput = z.infer<typeof zField>;
type FormInput = z.infer<typeof zFormVersionPayload>;

export function NewVersionPage() {
  const { formId } = useParams();
  const navigate = useNavigate();
  const form = useForm<FormInput>({
    resolver: zodResolver(zFormVersionPayload),
    defaultValues: { fields: [] },
  });
  const { fields, append, remove } = useFieldArray({ control: form.control, name: 'fields' });

  const onAddField = (type: FieldInput['type']) =>
    append({ type, fieldKey: `${type}_${fields.length + 1}`, label: `${type} field`, required: false, order: fields.length, helpText: '', config: type === 'select' || type === 'radio' ? { options: ['A', 'B'] } : {} } as any);

  const onSubmit = form.handleSubmit(async (data) => {
    const created = await api<any>(`/forms/${formId}/versions`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    navigate(`/forms/${formId}/versions/${created.version}`);
  });

  return (
    <div style={{ padding: 16 }}>
      <h2>New Version</h2>
      <div style={{ marginBottom: 12 }}>
        {FieldTypeOptions.map((t) => (
          <button key={t} onClick={() => onAddField(t as any)} style={{ marginRight: 8 }}>
            Add {t}
          </button>
        ))}
      </div>
      <form onSubmit={onSubmit}>
        <h3>Fields</h3>
        {fields.length === 0 && <p>No fields yet. Use buttons above to add.</p>}
        {fields.map((f, idx) => (
          <div key={f.id} style={{ border: '1px solid #ddd', padding: 8, marginBottom: 8 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <input placeholder="fieldKey" {...form.register(`fields.${idx}.fieldKey` as const)} />
              <input placeholder="label" {...form.register(`fields.${idx}.label` as const)} />
              <select {...form.register(`fields.${idx}.type` as const)}>
                {FieldTypeOptions.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <label>
                Required
                <input type="checkbox" {...form.register(`fields.${idx}.required` as const)} />
              </label>
              <button type="button" onClick={() => remove(idx)}>
                Remove
              </button>
            </div>
            <div>
              <small>Help</small>
              <input placeholder="help" {...form.register(`fields.${idx}.helpText` as const)} />
            </div>
            {['select', 'radio'].includes((form.getValues().fields?.[idx] as any)?.type) && (
              <div>
                <small>Options (comma separated)</small>
                <input
                  defaultValue={((form.getValues().fields?.[idx] as any)?.config?.options ?? ['A', 'B']).join(',')}
                  onBlur={(e) => {
                    const v = e.target.value.split(',').map((s) => s.trim()).filter(Boolean);
                    form.setValue(`fields.${idx}.config` as any, { options: v } as any);
                  }}
                />
              </div>
            )}
          </div>
        ))}
        <button type="submit">Create Version</button>
      </form>
    </div>
  );
}

