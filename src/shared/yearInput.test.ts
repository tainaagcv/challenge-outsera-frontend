import { describe, expect, it } from 'vitest'
import { parseYearInput } from './yearInput'

describe('parseYearInput (D-05, D-07)', () => {
  it.each([
    ['1990', 1990],
    [' 2015 ', 2015],
  ])('accepts %j', (input, expected) => {
    expect(parseYearInput(input)).toBe(expected)
  })

  it.each(['', '   ', 'abc', '199', '19900', '0999', '-199', '19.9', '1e3'])(
    'rejects %j',
    (input) => {
      expect(parseYearInput(input)).toBeNull()
    },
  )
})
