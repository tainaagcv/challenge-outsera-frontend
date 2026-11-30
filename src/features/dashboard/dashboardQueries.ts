import { skipToken, useQuery } from '@tanstack/react-query'
import {
  fetchProducerIntervals,
  fetchStudiosWithWinCount,
  fetchWinnersByYear,
  fetchYearsWithMultipleWinners,
} from '../../api/moviesApi'
import { movieQueryKeys } from '../../api/queryKeys'

export function useYearsWithMultipleWinners() {
  return useQuery({
    queryKey: movieQueryKeys.yearsWithMultipleWinners(),
    queryFn: ({ signal }) => fetchYearsWithMultipleWinners(signal),
  })
}

export function useStudiosWithWinCount() {
  return useQuery({
    queryKey: movieQueryKeys.studiosWithWinCount(),
    queryFn: ({ signal }) => fetchStudiosWithWinCount(signal),
  })
}

export function useProducerIntervals() {
  return useQuery({
    queryKey: movieQueryKeys.producerIntervals(),
    queryFn: ({ signal }) => fetchProducerIntervals(signal),
  })
}

/** Só consulta depois que um ano válido foi submetido (D-07); `null` não consulta. */
export function useWinnersByYear(year: number | null) {
  return useQuery({
    queryKey: movieQueryKeys.winnersByYear(year),
    queryFn:
      year === null
        ? skipToken
        : ({ signal }) => fetchWinnersByYear(year, signal),
  })
}
