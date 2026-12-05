import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Dev proxy: browser talks to /graphql on the same origin, Vite forwards to the backend
    proxy: { '/graphql': 'http://localhost:4000' },
  },
});
