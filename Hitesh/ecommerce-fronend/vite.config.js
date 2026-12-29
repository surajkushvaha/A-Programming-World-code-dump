import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const fromRoot = (path) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Keeps the existing REACT_APP_ variable names working.
  envPrefix: ['VITE_', 'REACT_APP_'],
  resolve: {
    alias: {
      '@components': fromRoot('./src/components/layouts'),
      '@common': fromRoot('./src/components/common'),
      '@pages': fromRoot('./src/pages'),
      '@assets': fromRoot('./src/assets'),
      '@constants': fromRoot('./src/constants'),
      '@api': fromRoot('./src/api'),
    },
  },
  server: { port: 3000 },
  build: { outDir: 'build' },
  test: { environment: 'jsdom', globals: true, setupFiles: './src/setupTests.js' },
});
