import { QueryClient } from '@tanstack/react-query'

const FIVE_MINUTES = 5 * 60 * 1000

/** Padrões explícitos do ADR-0003. Um cliente novo por aplicação (e por teste). */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false, // D-10: retentativa somente manual
        refetchOnWindowFocus: false,
        staleTime: FIVE_MINUTES,
      },
    },
  })
}
