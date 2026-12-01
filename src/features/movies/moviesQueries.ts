import { useQuery } from '@tanstack/react-query'
import { fetchMoviesPage } from '../../api/moviesApi'
import { movieQueryKeys } from '../../api/queryKeys'
import type { MoviePageParams } from '../../api/schemas'

/** Mesmos filtros (ano e vencedor): só a página mudou. */
export function haveSameFilters(
  previous: MoviePageParams,
  next: MoviePageParams,
): boolean {
  return previous.year === next.year && previous.winner === next.winner
}

/**
 * Troca de página: mantém as linhas anteriores visíveis com "Updating…" (CA-53).
 * Troca de filtro: sem dados anteriores — a consulta volta a carregar e a lista
 * mostra o esqueleto (D-19).
 */
export function useMoviesPage(params: MoviePageParams) {
  return useQuery({
    queryKey: movieQueryKeys.page(params),
    queryFn: ({ signal }) => fetchMoviesPage(params, signal),
    placeholderData: (previousData, previousQuery) => {
      const previousParams = previousQuery?.queryKey[2]
      return previousParams && haveSameFilters(previousParams, params)
        ? previousData
        : undefined
    },
  })
}
