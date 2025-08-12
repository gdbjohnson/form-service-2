import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../lib/api';
export function VersionDetailPage() {
    const { formId, version } = useParams();
    const [data, setData] = React.useState(null);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState(null);
    React.useEffect(() => {
        api(`/forms/${formId}/versions/${version}`)
            .then(setData)
            .catch((e) => setError(String(e)))
            .finally(() => setLoading(false));
    }, [formId, version]);
    if (loading)
        return _jsx("p", { children: "Loading\u2026" });
    if (error)
        return _jsx("p", { style: { color: 'red' }, children: error });
    if (!data)
        return null;
    const { version: v, fields } = data;
    return (_jsxs("div", { style: { padding: 16 }, children: [_jsxs("h2", { children: ["Version v", v.version, " ", v.is_active ? '(active)' : ''] }), _jsx("h3", { children: "Fields" }), _jsx("ul", { children: fields.map((f) => (_jsxs("li", { children: ["[", f.type, "] ", _jsx("strong", { children: f.label }), " \u2013 key: ", f.field_key, " ", f.required ? '(required)' : ''] }, f.id))) })] }));
}
