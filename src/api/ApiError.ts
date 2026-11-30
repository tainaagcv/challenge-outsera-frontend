export type ApiErrorKind = 'http' | 'network' | 'timeout' | 'contract'

interface ApiErrorOptions {
  kind: ApiErrorKind
  message: string
  status?: number
  /** Detalhe devolvido pela API, só para diagnóstico. Nunca exibir na interface. */
  detail?: string
  cause?: unknown
}

/** Falhas recuperáveis com nova tentativa manual (D-10): rede, timeout, 408, 429 e 5xx. */
export function isRetryableStatus(status: number): boolean {
  return status === 408 || status === 429 || status >= 500
}

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status: number | undefined
  readonly detail: string | undefined
  readonly retryable: boolean

  constructor({ kind, message, status, detail, cause }: ApiErrorOptions) {
    super(message, { cause })
    this.name = 'ApiError'
    this.kind = kind
    this.status = status
    this.detail = detail
    this.retryable =
      kind === 'network' ||
      kind === 'timeout' ||
      (kind === 'http' && status !== undefined && isRetryableStatus(status))
  }
}

/** Decide se a interface oferece "Try again" (D-10). Erros que não são `ApiError` não são recuperáveis. */
export function isRetryableError(error: unknown): boolean {
  return error instanceof ApiError && error.retryable
}
