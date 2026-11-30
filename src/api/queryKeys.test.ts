import { describe, expect, it } from 'vitest'
import { movieQueryKeys } from './queryKeys'

describe('movieQueryKeys', () => {
  it('scopes every key under movies', () => {
    const keys = [
      movieQueryKeys.page({ page: 0, size: 15 }),
      movieQueryKeys.yearsWithMultipleWinners(),
      movieQueryKeys.studiosWithWinCount(),
      movieQueryKeys.producerIntervals(),
      movieQueryKeys.winnersByYear(1990),
    ]

    for (const key of keys) expect(key[0]).toBe('movies')
    expect(new Set(keys.map((key) => JSON.stringify(key))).size).toBe(
      keys.length,
    )
  })

  it('distinguishes winner=false from an absent winner filter (D-04)', () => {
    expect(
      movieQueryKeys.page({ page: 0, size: 15, winner: false }),
    ).not.toEqual(movieQueryKeys.page({ page: 0, size: 15 }))
  })
})
