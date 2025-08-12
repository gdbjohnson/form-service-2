import React from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../lib/api';

export function ReportsPage() {
  const { formId } = useParams();
  const [data, setData] = React.useState<any | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    api(`/forms/${formId}/stats`)
      .then(setData)
      .catch((e) => setError(String(e)))
      .finally(() => setLoading(false));
  }, [formId]);

  if (loading) return <p>Loading…</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!data) return null;

  return (
    <div style={{ padding: 16 }}>
      <h2>Reports</h2>
      <div style={{ display: 'flex', gap: 16 }}>
        <div style={{ border: '1px solid #eee', padding: 12 }}>
          <strong>Total submissions</strong>
          <div style={{ fontSize: 24 }}>{data.total}</div>
        </div>
      </div>
      <h3>Submissions by day</h3>
      <ul>
        {data.byDay.map((d: any) => (
          <li key={d.day}>
            {d.day}: {d.count}
          </li>
        ))}
      </ul>
      <h3>Select/Radio frequency</h3>
      {Object.entries<any>(data.selectRadioFreq).map(([key, arr]) => (
        <div key={key} style={{ marginBottom: 12 }}>
          <strong>{key}</strong>
          <ul>
            {arr.map((o: any) => (
              <li key={o.option}>
                {o.option}: {o.count}
              </li>
            ))}
          </ul>
        </div>
      ))}
      <h3>Numeric summaries</h3>
      {Object.entries<any>(data.numericSummary).map(([key, v]) => (
        <div key={key}>
          <strong>{key}</strong>: count={v.count} min={v.min} max={v.max} avg={v.avg}
        </div>
      ))}
    </div>
  );
}

