import React from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../lib/api';

export function VersionDetailPage() {
  const { formId, version } = useParams();
  const [data, setData] = React.useState<any | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    api(`/forms/${formId}/versions/${version}`)
      .then(setData)
      .catch((e) => setError(String(e)))
      .finally(() => setLoading(false));
  }, [formId, version]);

  if (loading) return <p>Loading…</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!data) return null;

  const { version: v, fields } = data;
  return (
    <div style={{ padding: 16 }}>
      <h2>
        Version v{v.version} {v.is_active ? '(active)' : ''}
      </h2>
      <h3>Fields</h3>
      <ul>
        {fields.map((f: any) => (
          <li key={f.id}>
            [{f.type}] <strong>{f.label}</strong> – key: {f.field_key} {f.required ? '(required)' : ''}
          </li>
        ))}
      </ul>
    </div>
  );
}

