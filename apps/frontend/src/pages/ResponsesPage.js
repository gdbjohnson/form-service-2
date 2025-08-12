import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../lib/api';
export function ResponsesPage() {
    const { formId } = useParams();
    const [items, setItems] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState(null);
    React.useEffect(() => {
        api(`/forms/${formId}/responses`)
            .then((r) => setItems(r.items))
            .catch((e) => setError(String(e)))
            .finally(() => setLoading(false));
    }, [formId]);
    const csv = React.useMemo(() => {
        if (!items.length)
            return '';
        const keys = Array.from(items.reduce((set, it) => {
            Object.keys(it.answers).forEach((k) => set.add(k));
            return set;
        }, new Set()));
        const header = ['id', 'submitted_at', ...keys];
        const rows = items.map((it) => {
            const ans = it.answers;
            return [it.id, it.submitted_at, ...keys.map((k) => JSON.stringify(ans[k] ?? ''))];
        });
        return [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    }, [items]);
    if (loading)
        return _jsx("p", { children: "Loading\u2026" });
    if (error)
        return _jsx("p", { style: { color: 'red' }, children: error });
    return (_jsxs("div", { style: { padding: 16 }, children: [_jsx("h2", { children: "Responses" }), _jsx("button", { onClick: () => {
                    const blob = new Blob([csv], { type: 'text/csv' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'responses.csv';
                    a.click();
                    URL.revokeObjectURL(url);
                }, children: "Export CSV" }), _jsxs("table", { style: { width: '100%', marginTop: 12 }, children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: "ID" }), _jsx("th", { children: "Submitted" }), _jsx("th", { children: "Answers" })] }) }), _jsx("tbody", { children: items.map((it) => (_jsxs("tr", { children: [_jsx("td", { children: it.id }), _jsx("td", { children: it.submitted_at }), _jsx("td", { children: _jsx("pre", { style: { margin: 0 }, children: JSON.stringify(it.answers, null, 2) }) })] }, it.id))) })] })] }));
}
