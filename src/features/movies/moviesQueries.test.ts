import { describe, expect, it } from 'vitest'
import { haveSameFilters } from './moviesQueries'

describe('haveSameFilters (D-19)', () => {
  it('is true when only the page changes', () => {
    expect(
      haveSameFilters(
        { page: 0, size: 15, year: 1986, winner: true },
        { page: 3, size: 15, year: 1986, winner: true },
      ),
    ).toBe(true)
  })

  it.each([
    [
      { page: 0, size: 15 },
      { page: 0, size: 15, year: 1986 },
    ],
    [
      { page: 0, size: 15, year: 1986 },
      { page: 0, size: 15, year: 1990 },
    ],
    [
      { page: 0, size: 15 },
      { page: 0, size: 15, winner: false },
    ],
    [
      { page: 0, size: 15, winner: true },
      { page: 0, size: 15, winner: false },
    ],
  ])('is false when a filter changes (%o → %o)', (previous, next) => {
    expect(haveSameFilters(previous, next)).toBe(false)
  })
})
