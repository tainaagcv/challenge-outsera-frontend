import { describe, expect, it } from 'vitest'
import {
  MAX_PAGE,
  PAGE_SIZE,
  parseMovieListParams,
  toApiParams,
  toSearchParams,
} from './movieListParams'

const parse = (search: string) =>
  parseMovieListParams(new URLSearchParams(search))

describe('parseMovieListParams (CA-51)', () => {
  it('defaults to page 1 without filters', () => {
    expect(parse('')).toEqual({ page: 1 })
  })

  it('reads valid page, year and winner', () => {
    expect(parse('page=3&year=1986&winner=true')).toEqual({
      page: 3,
      year: 1986,
      winner: true,
    })
  })

  it('keeps winner=false, which differs from an absent filter (D-04)', () => {
    expect(parse('winner=false')).toEqual({ page: 1, winner: false })
  })

  it.each(['page=0', 'page=-2', 'page=abc', 'page=1.5', 'page=02', 'page='])(
    'normalizes %s to page 1',
    (search) => {
      expect(parse(search).page).toBe(1)
    },
  )

  it('accepts the largest page the API index supports (int32)', () => {
    expect(MAX_PAGE).toBe(2_147_483_647)
    expect(parse('page=2147483647').page).toBe(2_147_483_647)
  })

  it.each(['page=2147483648', 'page=99999999999999999999'])(
    'treats %s, above the int32 limit, as page 1',
    (search) => {
      expect(parse(search).page).toBe(1)
    },
  )

  it.each(['year=12', 'year=abc', 'year=19860', 'year=0999'])(
    'drops %s',
    (search) => {
      expect(parse(search)).not.toHaveProperty('year')
    },
  )

  it.each(['winner=maybe', 'winner=yes', 'winner=TRUE', 'winner='])(
    'drops %s',
    (search) => {
      expect(parse(search)).not.toHaveProperty('winner')
    },
  )
})

describe('toSearchParams', () => {
  it('omits page 1 and absent filters', () => {
    expect(toSearchParams({ page: 1 }).toString()).toBe('')
  })

  it('serializes in a stable order', () => {
    expect(
      toSearchParams({ page: 2, year: 1990, winner: false }).toString(),
    ).toBe('page=2&year=1990&winner=false')
  })

  it('round-trips with parseMovieListParams', () => {
    const params = { page: 4, year: 2015, winner: true }
    expect(parseMovieListParams(toSearchParams(params))).toEqual(params)
  })
})

describe('toApiParams (D-02, D-03)', () => {
  it('converts the 1-based page to the 0-based API index with a fixed size', () => {
    expect(toApiParams({ page: 1 })).toEqual({ page: 0, size: PAGE_SIZE })
    expect(toApiParams({ page: 3, year: 1986, winner: false })).toEqual({
      page: 2,
      size: 15,
      year: 1986,
      winner: false,
    })
  })
})
