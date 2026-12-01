import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@features': path.resolve(import.meta.dirname, './src/features'),
      '@components': path.resolve(import.meta.dirname, './src/shared/components'),
      '@utils': path.resolve(import.meta.dirname, './src/shared/utils'),
      '@stores': path.resolve(import.meta.dirname, './src/shared/stores'),
      '@axios-client': path.resolve(import.meta.dirname, './src/shared/api/axiosClient'),
      '@api': path.resolve(import.meta.dirname, './src/shared/api'),
    },
  },
  test: {
    globals: true,
    environment: 'happy-dom',
    setupFiles: './src/setupTests.ts',
    include: ['src/**/*.test.{ts,tsx}', 'src/**/*.spec.{ts,tsx}'],
    maxWorkers: 2,
  },
});