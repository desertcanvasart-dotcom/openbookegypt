import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Next.js resolves `server-only` itself; outside Next it is an empty module.
  resolve: { alias: { 'server-only': 'next/dist/compiled/server-only/empty.js' } },
  test: {
    include: ['**/__tests__/**/*.test.ts', '**/*.test.ts'],
    exclude: ['node_modules/**', '.next/**'],
  },
})
