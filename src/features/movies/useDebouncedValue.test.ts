import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useDebouncedValue } from './useDebouncedValue'

describe('useDebouncedValue', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('updates only after the delay without changes (300 ms → D-05)', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebouncedValue(value, 300),
      { initialProps: { value: '' } },
    )

    rerender({ value: '1990' })
    act(() => vi.advanceTimersByTime(299))
    expect(result.current).toBe('')

    act(() => vi.advanceTimersByTime(1))
    expect(result.current).toBe('1990')
  })

  it('restarts the delay on each change, skipping intermediate values', () => {
    const seen: string[] = []
    const { rerender } = renderHook(
      ({ value }) => {
        const debounced = useDebouncedValue(value, 300)
        if (seen.at(-1) !== debounced) seen.push(debounced)
        return debounced
      },
      { initialProps: { value: '' } },
    )

    for (const value of ['1', '19', '198', '1986']) {
      rerender({ value })
      act(() => vi.advanceTimersByTime(200))
    }
    act(() => vi.advanceTimersByTime(300))

    expect(seen).toEqual(['', '1986'])
  })
})
