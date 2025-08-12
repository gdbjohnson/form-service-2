import React from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../lib/api';

type ResponseItem = {
  id: string;
  submitted_at: string;
  answers: Record<string, unknown>;
};

export function ResponsesPage() {
  const { formId } = useParams();
  const [items, setItems] = React.useState<ResponseItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    api<{ items: ResponseItem[] }>(`/forms/${formId}/responses`)
      .then((r) => setItems(r.items))
      .catch((e) => setError(String(e)))
      .finally(() => setLoading(false));
  }, [formId]);

  const csv = React.useMemo<string>(() => {
    if (!items.length) return '';
    const keys = Array.from(
      items.reduce((set, it) => {
        Object.keys(it.answers).forEach((k) => set.add(k));
        return set;
      }, new Set<string>()),
    );
    const header = ['id', 'submitted_at', ...keys];
    const rows = items.map((it) => {
      const ans: Record<string, unknown> = it.answers as Record<string, unknown>;
      return [it.id, it.submitted_at, ...keys.map((k) => JSON.stringify(ans[k] ?? ''))];
    });
    return [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  }, [items]);

  if (loading) return <p>Loading…</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;

  return (
    <div style={{ padding: 16 }}>
      <h2>Responses</h2>
      <button
        onClick={() => {
          const blob = new Blob([csv], { type: 'text/csv' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'responses.csv';
          a.click();
          URL.revokeObjectURL(url);
        }}
      >
        Export CSV
      </button>
      <table style={{ width: '100%', marginTop: 12 }}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Submitted</th>
            <th>Answers</th>
          </tr>
        </thead>
        <tbody>
          {items.map((it) => (
            <tr key={it.id}>
              <td>{it.id}</td>
              <td>{it.submitted_at}</td>
              <td>
                <pre style={{ margin: 0 }}>{JSON.stringify(it.answers, null, 2)}</pre>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
