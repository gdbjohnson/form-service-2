import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../lib/api';
export function FormOverviewPage() {
    const { formId } = useParams();
    const [data, setData] = React.useState(null);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState(null);
    React.useEffect(() => {
        api(`/forms/${formId}?versions=all`)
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
    const { form, versions } = data;
    return (_jsxs("div", { style: { padding: 16 }, children: [_jsx("h2", { children: form.name }), form.description && _jsx("p", { children: form.description }), _jsxs("div", { style: { marginBottom: 12 }, children: [_jsx(Link, { to: `/forms/${form.id}/fill`, children: "Fill" }), " |", ' ', _jsx(Link, { to: `/forms/${form.id}/responses`, children: "Responses" }), " |", ' ', _jsx(Link, { to: `/forms/${form.id}/reports`, children: "Reports" }), " |", ' ', _jsx(Link, { to: `/forms/${form.id}/versions/new`, children: "New Version" })] }), _jsx("h3", { children: "Versions" }), _jsx("ul", { children: versions.map((v) => (_jsxs("li", { children: ["v", v.version, " ", v.is_active ? '(active)' : '', " \u2013", ' ', _jsx(Link, { to: `/forms/${form.id}/versions/${v.version}`, children: "View" })] }, v.id))) })] }));
}
