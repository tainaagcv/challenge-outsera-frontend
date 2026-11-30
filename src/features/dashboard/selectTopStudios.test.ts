import { describe, expect, it } from 'vitest'
import { selectTopStudios } from './selectTopStudios'

describe('selectTopStudios (D-06)', () => {
  it('keeps the three studios with most wins, in descending order', () => {
    const top = selectTopStudios([
      { name: 'MGM', winCount: 3 },
      { name: 'Columbia Pictures', winCount: 7 },
      { name: 'Warner Bros.', winCount: 5 },
      { name: 'Paramount Pictures', winCount: 6 },
    ])

    expect(top.map((studio) => studio.name)).toEqual([
      'Columbia Pictures',
      'Paramount Pictures',
      'Warner Bros.',
    ])
  })

  it('breaks ties alphabetically, including at the third place', () => {
    const top = selectTopStudios([
      { name: 'Universal Studios', winCount: 2 },
      { name: 'Hollywood Pictures', winCount: 2 },
      { name: 'Columbia Pictures', winCount: 7 },
      { name: 'Universal Pictures', winCount: 2 },
    ])

    expect(top.map((studio) => studio.name)).toEqual([
      'Columbia Pictures',
      'Hollywood Pictures',
      'Universal Pictures',
    ])
  })

  it('returns fewer than three when the API has fewer studios', () => {
    expect(selectTopStudios([{ name: 'MGM', winCount: 1 }])).toHaveLength(1)
    expect(selectTopStudios([])).toEqual([])
  })

  it('does not mutate the input', () => {
    const studios = [
      { name: 'B', winCount: 1 },
      { name: 'A', winCount: 2 },
    ]
    selectTopStudios(studios)

    expect(studios.map((studio) => studio.name)).toEqual(['B', 'A'])
  })
})
