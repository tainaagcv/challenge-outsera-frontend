import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { fetchMoviesPage } from '../../api/moviesApi'
import { movieQueryKeys } from '../../api/queryKeys'
import type { MoviePageParams } from '../../api/schemas'

/** Mantém a página anterior visível enquanto a próxima carrega (CA-53). */
export function useMoviesPage(params: MoviePageParams) {
  return useQuery({
    queryKey: movieQueryKeys.page(params),
    queryFn: ({ signal }) => fetchMoviesPage(params, signal),
    placeholderData: keepPreviousData,
  })
}
