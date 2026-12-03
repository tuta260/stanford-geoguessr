import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
  // Firebase is one lazily loaded chunk (~170 kB gzipped), only fetched when accounts are configured.
  build: { chunkSizeWarningLimit: 650 },
});
