import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { buildResponseSchema } from '@shared/schemas/responseSchema';
import { api } from '../lib/api';
export function FillFormPage() {
    const { formId } = useParams();
    const [version, setVersion] = React.useState(null);
    const [fields, setFields] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState(null);
    React.useEffect(() => {
        (async () => {
            try {
                const d = await api(`/forms/${formId}`);
                const v = d.versions[d.versions.length - 1];
                setVersion(v.version);
                setFields(d.fieldsByVersion[v.version]);
            }
            catch (e) {
                setError(String(e));
            }
            finally {
                setLoading(false);
            }
        })();
    }, [formId]);
    const schema = React.useMemo(() => buildResponseSchema(fields.map((f) => ({
        type: f.type,
        fieldKey: f.field_key,
        label: f.label,
        helpText: f.help_text ?? undefined,
        required: f.required,
        order: f.order,
        config: f.config,
    }))), [fields]);
    const form = useForm({ resolver: zodResolver(schema), defaultValues: {} });
    if (loading)
        return _jsx("p", { children: "Loading\u2026" });
    if (error)
        return _jsx("p", { style: { color: 'red' }, children: error });
    if (!version)
        return _jsx("p", { children: "No version" });
    const onSubmit = form.handleSubmit(async (data) => {
        await api(`/forms/${formId}/responses`, {
            method: 'POST',
            body: JSON.stringify({ formVersion: version, data }),
        });
        alert('Submitted');
    });
    return (_jsxs("div", { style: { padding: 16 }, children: [_jsx("h2", { children: "Fill Form" }), _jsxs("form", { onSubmit: onSubmit, children: [fields.map((f) => (_jsxs("div", { style: { marginBottom: 12 }, children: [_jsxs("label", { children: [f.label, f.type === 'text' || f.type === 'textarea' ? (f.type === 'text' ? (_jsx("input", { ...form.register(f.field_key) })) : (_jsx("textarea", { ...form.register(f.field_key) }))) : f.type === 'number' ? (_jsx("input", { type: "number", ...form.register(f.field_key) })) : f.type === 'date' ? (_jsx("input", { type: "datetime-local", ...form.register(f.field_key) })) : f.type === 'select' ? (_jsx("select", { ...form.register(f.field_key), children: (f.config?.options ?? []).map((o) => (_jsx("option", { value: o, children: o }, o))) })) : f.type === 'radio' ? (_jsx("div", { children: (f.config?.options ?? []).map((o) => (_jsxs("label", { style: { marginRight: 8 }, children: [_jsx("input", { type: "radio", value: o, ...form.register(f.field_key) }), " ", o] }, o))) })) : (_jsx("input", { type: "checkbox", ...form.register(f.field_key) }))] }), form.formState.errors[f.field_key] && (_jsx("div", { style: { color: 'red' }, children: form.formState.errors[f.field_key]?.message })), f.help_text && _jsx("small", { children: f.help_text })] }, f.field_key))), _jsx("button", { type: "submit", children: "Submit" })] })] }));
}
