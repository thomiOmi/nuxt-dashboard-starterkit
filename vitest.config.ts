import { defineConfig } from 'vitest/config'
import { defineVitestProject } from '@nuxt/test-utils/config'

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'unit',
          environment: 'node',
          include: ['tests/unit/**/*.{test,spec}.ts', 'layers/*/tests/unit/**/*.{test,spec}.ts']
        }
      },
      await defineVitestProject({
        test: {
          name: 'feature',
          environment: 'nuxt',
          include: ['tests/feature/**/*.{test,spec}.ts', 'layers/*/tests/feature/**/*.{test,spec}.ts'],
          hookTimeout: 120_000
        }
      }),
      {
        test: {
          name: 'e2e',
          environment: 'node',
          include: ['tests/e2e/**/*.{test,spec}.ts']
        }
      }
    ]
  }
})
