import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../lib/api';
export function ReportsPage() {
    const { formId } = useParams();
    const [data, setData] = React.useState(null);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState(null);
    React.useEffect(() => {
        api(`/forms/${formId}/stats`)
            .then(setData)
            .catch((e) => setError(String(e)))
            .finally(() => setLoading(false));
    }, [formId]);
    if (loading)
        return _jsx("p", { children: "Loading\u2026" });
    if (error)
        return _jsx("p", { style: { color: 'red' }, children: error });
    if (!data)
        return null;
    return (_jsxs("div", { style: { padding: 16 }, children: [_jsx("h2", { children: "Reports" }), _jsx("div", { style: { display: 'flex', gap: 16 }, children: _jsxs("div", { style: { border: '1px solid #eee', padding: 12 }, children: [_jsx("strong", { children: "Total submissions" }), _jsx("div", { style: { fontSize: 24 }, children: data.total })] }) }), _jsx("h3", { children: "Submissions by day" }), _jsx("ul", { children: data.byDay.map((d) => (_jsxs("li", { children: [d.day, ": ", d.count] }, d.day))) }), _jsx("h3", { children: "Select/Radio frequency" }), Object.entries(data.selectRadioFreq).map(([key, arr]) => (_jsxs("div", { style: { marginBottom: 12 }, children: [_jsx("strong", { children: key }), _jsx("ul", { children: arr.map((o) => (_jsxs("li", { children: [o.option, ": ", o.count] }, o.option))) })] }, key))), _jsx("h3", { children: "Numeric summaries" }), Object.entries(data.numericSummary).map(([key, v]) => (_jsxs("div", { children: [_jsx("strong", { children: key }), ": count=", v.count, " min=", v.min, " max=", v.max, " avg=", v.avg] }, key)))] }));
}
