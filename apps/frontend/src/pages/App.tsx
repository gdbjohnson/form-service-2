import React from 'react';
import { FormsList } from '../views/FormsList';

export function App() {
  return (
    <div style={{ fontFamily: 'system-ui', padding: 16 }}>
      <h1>Dynamic Forms</h1>
      <FormsList />
    </div>
  );
}

