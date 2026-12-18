import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const stub = fileURLToPath(new URL('./src/stub.js', import.meta.url));

// base './' → the built site works from any folder, any host, even a USB stick.
export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: { alias: { html2canvas: stub, canvg: stub, dompurify: stub } },
  build: { chunkSizeWarningLimit: 900, assetsInlineLimit: 0 },
});
