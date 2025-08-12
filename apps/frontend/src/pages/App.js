import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { FormsList } from '../views/FormsList';
import { Link } from 'react-router-dom';
export function App() {
    return (_jsxs("div", { style: { fontFamily: 'system-ui', padding: 16 }, children: [_jsx("h1", { children: "Dynamic Forms" }), _jsxs("nav", { style: { marginBottom: 12 }, children: [_jsx(Link, { to: "/", children: "Home" }), " | ", _jsx(Link, { to: "/forms/new", children: "New Form" })] }), _jsx(FormsList, {})] }));
}
