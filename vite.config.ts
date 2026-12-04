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
    // Only tests that import a module reachable from src/main.tsx -> src/App.jsx are collected,
    // so a red run means the shipped app is broken. The many unrouted or duplicate modules in
    // src/ (and the dead root app/, components/, lib/, js/ trees) are deliberately left out.
    // src/testCollection.test.ts fails if this list drifts from the live import graph.
    include: [
      'src/testCollection.test.ts',
      'src/App.test.jsx',
      'src/components/DestinationHero.test.jsx',
      'src/components/Footer.test.jsx',
      'src/components/Header.test.jsx',
      'src/components/Header.test.tsx',
      'src/pages/DestinationDetailPage.test.jsx',
      'src/pages/ExplorePage.test.jsx',
      'src/pages/NotFoundPage.test.jsx',
    ],
    exclude: [...configDefaults.exclude, 'src/app/**'],
  },
})