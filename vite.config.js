import { defineConfig } from 'vite';

export default defineConfig({
  // GitHub Pages serves this repository from /Tahun-baru/.
  // Local development and preview use the root path.
  base: process.env.GITHUB_ACTIONS ? '/Tahun-baru/' : '/',
  build: {
    target: 'es2022',
    outDir: 'dist',
    sourcemap: false,
    assetsInlineLimit: 4096,
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
  },
});
