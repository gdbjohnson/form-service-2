import React from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { App } from './pages/App';
import { NewFormPage } from './pages/NewFormPage';
import { FillFormPage } from './pages/FillFormPage';
import { ResponsesPage } from './pages/ResponsesPage';
import { ReportsPage } from './pages/ReportsPage';

const router = createBrowserRouter([
  { path: '/', element: <App /> },
  { path: '/forms/new', element: <NewFormPage /> },
  { path: '/forms/:formId/fill', element: <FillFormPage /> },
  { path: '/forms/:formId/responses', element: <ResponsesPage /> },
  { path: '/forms/:formId/reports', element: <ReportsPage /> },
]);

const root = createRoot(document.getElementById('root')!);
root.render(<RouterProvider router={router} />);

