// Builds ONE self-contained HTML file (app + fonts + logo inlined) that opens
// offline by double-click, e.g. sent over WhatsApp or copied to a phone.
import { defineConfig, mergeConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import base from './vite.config.js';

export default mergeConfig(base, defineConfig({
  plugins: [viteSingleFile()],
  build: { outDir: 'dist-single', assetsInlineLimit: 100000000 },
}));
