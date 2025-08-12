import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../lib/api';

export function FormOverviewPage() {
  const { formId } = useParams();
  const [data, setData] = React.useState<any | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    api(`/forms/${formId}?versions=all`)
      .then(setData)
      .catch((e) => setError(String(e)))
      .finally(() => setLoading(false));
  }, [formId]);

  if (loading) return <p>Loading…</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!data) return null;

  const { form, versions } = data;

  return (
    <div style={{ padding: 16 }}>
      <h2>{form.name}</h2>
      {form.description && <p>{form.description}</p>}
      <div style={{ marginBottom: 12 }}>
        <Link to={`/forms/${form.id}/fill`}>Fill</Link> |{' '}
        <Link to={`/forms/${form.id}/responses`}>Responses</Link> |{' '}
        <Link to={`/forms/${form.id}/reports`}>Reports</Link> |{' '}
        <Link to={`/forms/${form.id}/versions/new`}>New Version</Link>
      </div>
      <h3>Versions</h3>
      <ul>
        {versions.map((v: any) => (
          <li key={v.id}>
            v{v.version} {v.is_active ? '(active)' : ''} –{' '}
            <Link to={`/forms/${form.id}/versions/${v.version}`}>View</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

