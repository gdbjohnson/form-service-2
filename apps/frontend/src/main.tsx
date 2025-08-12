import React from 'react';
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
  { path: '/', element: <App /> },
  { path: '/forms/new', element: <NewFormPage /> },
  { path: '/forms/:formId/fill', element: <FillFormPage /> },
  { path: '/forms/:formId/responses', element: <ResponsesPage /> },
  { path: '/forms/:formId/reports', element: <ReportsPage /> },
  { path: '/forms/:formId', element: <FormOverviewPage /> },
  { path: '/forms/:formId/versions/:version', element: <VersionDetailPage /> },
  { path: '/forms/:formId/versions/new', element: <NewVersionPage /> },
]);

const root = createRoot(document.getElementById('root')!);
root.render(<RouterProvider router={router} />);

