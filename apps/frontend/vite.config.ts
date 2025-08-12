import { defineConfig } from 'vite';
import path from 'node:path';

export default defineConfig({
  server: { port: 5173 },
  resolve: {
    alias: {
      '@shared': path.resolve(__dirname, '../../packages/shared/src'),
      '@packages/shared': path.resolve(__dirname, '../../packages/shared/src'),
    },
  },
});

