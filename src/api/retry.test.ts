import { describe, expect, it, vi } from 'vitest'
import { ApiError } from './ApiError'
import { retryHandler } from './retry'

describe('retryHandler (D-10)', () => {
  it('returns a function that calls refetch for a retryable ApiError', () => {
    const refetch = vi.fn()
    const error = new ApiError({ kind: 'http', status: 503, message: 'x' })

    const retry = retryHandler({ error, refetch })

    expect(retry).toBeTypeOf('function')
    expect(refetch).not.toHaveBeenCalled()
    retry?.()
    expect(refetch).toHaveBeenCalledTimes(1)
  })

  it('returns undefined for a non-retryable ApiError', () => {
    const refetch = vi.fn()
    const error = new ApiError({ kind: 'http', status: 404, message: 'x' })

    expect(retryHandler({ error, refetch })).toBeUndefined()
  })

  it('returns undefined for an error that is not an ApiError', () => {
    const refetch = vi.fn()

    expect(retryHandler({ error: new Error('x'), refetch })).toBeUndefined()
  })
})
