import React from 'react';
import { FormsList } from '../views/FormsList';
import { Link } from 'react-router-dom';

export function App() {
  return (
    <div style={{ fontFamily: 'system-ui', padding: 16 }}>
      <h1>Dynamic Forms</h1>
      <nav style={{ marginBottom: 12 }}>
        <Link to="/">Home</Link> | <Link to="/forms/new">New Form</Link>
      </nav>
      <FormsList />
    </div>
  );
}

