import type { MoviePageParams } from './schemas'

/** Chaves do TanStack Query, centralizadas (ADR-0003). */
export const movieQueryKeys = {
  all: ['movies'] as const,
  page: (params: MoviePageParams) =>
    [...movieQueryKeys.all, 'page', params] as const,
  yearsWithMultipleWinners: () =>
    [...movieQueryKeys.all, 'years-with-multiple-winners'] as const,
  studiosWithWinCount: () =>
    [...movieQueryKeys.all, 'studios-with-win-count'] as const,
  producerIntervals: () =>
    [...movieQueryKeys.all, 'producer-intervals'] as const,
  winnersByYear: (year: number | null) =>
    [...movieQueryKeys.all, 'winners-by-year', year] as const,
}
