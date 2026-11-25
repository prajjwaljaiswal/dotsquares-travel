/// <reference types="vitest" />
import { configDefaults, defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': '/src',
    },
  },
  // A few remaining .js files (e.g. App.js) contain JSX — this only affects the dependency
  // pre-bundling scan, not the main transform pipeline, so it can't break .ts/.tsx handling.
  optimizeDeps: {
    esbuildOptions: {
      loader: { '.js': 'jsx' },
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
  },
  preview: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.ts',
    // Only the Vite app under src/ is live; src/app/ is a nested Next-style tree Vite never
    // serves, and the root app/, components/, lib/ and js/ trees are dead rebuilds.
    include: ['src/**/*.{test,spec}.{js,jsx,ts,tsx}'],
    exclude: [...configDefaults.exclude, 'src/app/**'],
  },
})