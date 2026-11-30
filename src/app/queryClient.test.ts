import { describe, expect, it } from 'vitest'
import { createQueryClient } from './queryClient'

describe('createQueryClient', () => {
  it('applies the defaults from ADR-0003', () => {
    const queries = createQueryClient().getDefaultOptions().queries

    expect(queries).toMatchObject({
      retry: false,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    })
  })

  it('creates an independent client on each call', () => {
    expect(createQueryClient()).not.toBe(createQueryClient())
  })
})
