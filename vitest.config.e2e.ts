import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    setupFiles: ['./vitest.setup.ts'],
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
  },
});
