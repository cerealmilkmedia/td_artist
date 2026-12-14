import { defineConfig } from 'vitest/config';
import os from 'node:os';
import path from 'node:path';

export default defineConfig({
  // outside the project: next dev watches it, and every test run would reload an open page
  cacheDir: path.join(os.tmpdir(), 'portfolio-vite'),
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
});
