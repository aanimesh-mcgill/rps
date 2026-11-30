/**
 * Development proxy. The React screen runs on Vite. /api calls are forwarded to the local Node server on port 3001.
 */
import { defineConfig } from 'vite';

export default defineConfig({
  server: { proxy: { '/api': 'http://127.0.0.1:3001' } },
});
