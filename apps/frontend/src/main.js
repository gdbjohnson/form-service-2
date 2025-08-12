import { jsx as _jsx } from "react/jsx-runtime";
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { App } from './pages/App';
import { NewFormPage } from './pages/NewFormPage';
import { FillFormPage } from './pages/FillFormPage';
import { ResponsesPage } from './pages/ResponsesPage';
import { ReportsPage } from './pages/ReportsPage';
import { FormOverviewPage } from './pages/FormOverviewPage';
import { VersionDetailPage } from './pages/VersionDetailPage';
import { NewVersionPage } from './pages/NewVersionPage';
const router = createBrowserRouter([
    { path: '/', element: _jsx(App, {}) },
    { path: '/forms/new', element: _jsx(NewFormPage, {}) },
    { path: '/forms/:formId/fill', element: _jsx(FillFormPage, {}) },
    { path: '/forms/:formId/responses', element: _jsx(ResponsesPage, {}) },
    { path: '/forms/:formId/reports', element: _jsx(ReportsPage, {}) },
    { path: '/forms/:formId', element: _jsx(FormOverviewPage, {}) },
    { path: '/forms/:formId/versions/:version', element: _jsx(VersionDetailPage, {}) },
    { path: '/forms/:formId/versions/new', element: _jsx(NewVersionPage, {}) },
]);
const root = createRoot(document.getElementById('root'));
root.render(_jsx(RouterProvider, { router: router }));
