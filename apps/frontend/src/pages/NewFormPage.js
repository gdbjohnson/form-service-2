import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useNavigate } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { zFormDefinition } from '@shared/schemas/form';
import { api } from '../lib/api';
const FieldTypeOptions = ['text', 'textarea', 'number', 'date', 'select', 'radio', 'checkbox'];
export function NewFormPage() {
    const navigate = useNavigate();
    const form = useForm({
        resolver: zodResolver(zFormDefinition),
        defaultValues: { name: '', description: '', fields: [] },
    });
    const { fields, append, remove } = useFieldArray({ control: form.control, name: 'fields' });
    const onAddField = (type) => append({ type, fieldKey: `${type}_${fields.length + 1}`, label: `${type} field`, required: false, order: fields.length, helpText: '', config: type === 'select' || type === 'radio' ? { options: ['A', 'B'] } : {} });
    const onSubmit = form.handleSubmit(async (data) => {
        const created = await api('/forms', { method: 'POST', body: JSON.stringify(data) });
        navigate(`/forms/${created.form.id}/fill`);
    });
    return (_jsxs("div", { style: { padding: 16 }, children: [_jsx("h2", { children: "New Form" }), _jsx("div", { style: { marginBottom: 12 }, children: FieldTypeOptions.map((t) => (_jsxs("button", { onClick: () => onAddField(t), style: { marginRight: 8 }, children: ["Add ", t] }, t))) }), _jsxs("form", { onSubmit: onSubmit, children: [_jsx("div", { children: _jsxs("label", { children: ["Name", _jsx("input", { ...form.register('name') })] }) }), _jsx("div", { children: _jsxs("label", { children: ["Description", _jsx("input", { ...form.register('description') })] }) }), _jsx("h3", { children: "Fields" }), fields.length === 0 && _jsx("p", { children: "No fields yet. Use buttons above to add." }), fields.map((f, idx) => (_jsxs("div", { style: { border: '1px solid #ddd', padding: 8, marginBottom: 8 }, children: [_jsxs("div", { style: { display: 'flex', gap: 8 }, children: [_jsx("input", { placeholder: "fieldKey", ...form.register(`fields.${idx}.fieldKey`) }), _jsx("input", { placeholder: "label", ...form.register(`fields.${idx}.label`) }), _jsx("select", { ...form.register(`fields.${idx}.type`), children: FieldTypeOptions.map((t) => (_jsx("option", { value: t, children: t }, t))) }), _jsxs("label", { children: ["Required", _jsx("input", { type: "checkbox", ...form.register(`fields.${idx}.required`) })] }), _jsx("button", { type: "button", onClick: () => remove(idx), children: "Remove" })] }), _jsxs("div", { children: [_jsx("small", { children: "Help" }), _jsx("input", { placeholder: "help", ...form.register(`fields.${idx}.helpText`) })] }), ['select', 'radio'].includes(form.getValues().fields?.[idx]?.type) && (_jsxs("div", { children: [_jsx("small", { children: "Options (comma separated)" }), _jsx("input", { defaultValue: (form.getValues().fields?.[idx]?.config?.options ?? ['A', 'B']).join(','), onBlur: (e) => {
                                            const v = e.target.value.split(',').map((s) => s.trim()).filter(Boolean);
                                            form.setValue(`fields.${idx}.config`, { options: v });
                                        } })] }))] }, f.id))), _jsx("button", { type: "submit", children: "Create" })] })] }));
}
