import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // The icon package is large: load it once per worker, not once per test file.
    isolate: false,
    maxWorkers: 4,
    // The first render in a worker compiles the components.
    testTimeout: 15_000,
  },
});
