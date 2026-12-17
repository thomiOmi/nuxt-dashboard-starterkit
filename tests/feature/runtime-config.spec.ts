import { describe, expect, it } from 'vitest'
import { useRuntimeConfig } from '#imports'

describe('Nuxt runtime environment', () => {
  it('exposes the Nuxt runtime config', () => {
    const config = useRuntimeConfig()
    expect(config.public).toBeTypeOf('object')
  })
})
