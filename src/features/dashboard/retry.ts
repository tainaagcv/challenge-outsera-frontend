import { isRetryableError } from '../../api/ApiError'

/** "Try again" só para falhas recuperáveis (D-10); `undefined` esconde o botão. */
export function retryHandler(query: {
  error: unknown
  refetch: () => unknown
}): (() => void) | undefined {
  return isRetryableError(query.error) ? () => void query.refetch() : undefined
}
