import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { api } from '../lib/api';
import { Link } from 'react-router-dom';
export function FormsList() {
    const [forms, setForms] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState(null);
    React.useEffect(() => {
        api('/forms')
            .then(setForms)
            .catch((e) => setError(String(e)))
            .finally(() => setLoading(false));
    }, []);
    if (loading)
        return _jsx("p", { children: "Loading\u2026" });
    if (error)
        return _jsx("p", { style: { color: 'red' }, children: error });
    return (_jsxs("div", { children: [_jsxs("div", { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' }, children: [_jsx("h2", { children: "Forms" }), _jsx("a", { href: "#/forms/new", children: "New Form" })] }), _jsx("ul", { children: forms.map((f) => (_jsxs("li", { style: { marginBottom: 8 }, children: [_jsx("strong", { children: f.name }), " (v", f.currentVersion, ") \u2013 submissions: ", Number(f.submissionCount), ' ', _jsx(Link, { to: `/forms/${f.id}/fill`, style: { marginLeft: 8 }, children: "Fill" }), _jsx(Link, { to: `/forms/${f.id}/responses`, style: { marginLeft: 8 }, children: "Responses" }), _jsx(Link, { to: `/forms/${f.id}/reports`, style: { marginLeft: 8 }, children: "Reports" })] }, f.id))) })] }));
}
