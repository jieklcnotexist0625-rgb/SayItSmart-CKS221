import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// SKELETON config — owner of the PWA block: Gabriel Gan (WP3, branch wp3-offline).
// Add vite-plugin-pwa here: service worker (Workbox), manifest, audio runtime caching.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:4000' },
  },
  preview: {
    port: 4173,
    proxy: { '/api': 'http://localhost:4000' },
  },
});
