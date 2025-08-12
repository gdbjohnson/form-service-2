import React from 'react';
import { api } from '../lib/api';

type FormListItem = {
  id: string;
  name: string;
  description: string | null;
  currentVersion: number;
  submissionCount: string | number;
};

export function FormsList() {
  const [forms, setForms] = React.useState<FormListItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    api<FormListItem[]>('/forms')
      .then(setForms)
      .catch((e) => setError(String(e)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading…</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Forms</h2>
        <a href="#/forms/new">New Form</a>
      </div>
      <ul>
        {forms.map((f) => (
          <li key={f.id} style={{ marginBottom: 8 }}>
            <strong>{f.name}</strong> (v{f.currentVersion}) – submissions: {Number(f.submissionCount)}
            {' '}
            <a href={`#/forms/${f.id}/fill`} style={{ marginLeft: 8 }}>Fill</a>
            <a href={`#/forms/${f.id}/responses`} style={{ marginLeft: 8 }}>Responses</a>
            <a href={`#/forms/${f.id}/reports`} style={{ marginLeft: 8 }}>Reports</a>
          </li>
        ))}
      </ul>
    </div>
  );
}

