import { describe, expect, it } from 'vitest'
import { randomFrom, randomInt } from '../../app/utils'

describe('randomInt', () => {
  it('returns the only possible value when min equals max', () => {
    expect(randomInt(5, 5)).toBe(5)
  })

  it('stays within the inclusive bounds', () => {
    for (let index = 0; index < 100; index++) {
      const value = randomInt(1, 10)
      expect(value).toBeGreaterThanOrEqual(1)
      expect(value).toBeLessThanOrEqual(10)
    }
  })
})

describe('randomFrom', () => {
  it('returns the only element of a single-item array', () => {
    expect(randomFrom([42])).toBe(42)
  })
})
