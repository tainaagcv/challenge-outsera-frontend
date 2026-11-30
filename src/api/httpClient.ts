import { ApiError } from './ApiError'
import { REQUEST_TIMEOUT_MS } from './config'
import { apiErrorBodySchema } from './schemas'

interface GetJsonOptions {
  /** Sinal do chamador (TanStack Query): navegação, troca de filtro ou desmontagem. */
  signal?: AbortSignal
  timeoutMs?: number
}

/**
 * GET que devolve o corpo JSON como `unknown`; a validação do contrato fica em `moviesApi`.
 *
 * - Impõe o timeout com um `AbortController` próprio disparado por `setTimeout`
 *   (testável com fake timers) e o combina com o sinal do chamador.
 * - Cancelamento pelo chamador relança o erro original (o TanStack Query o trata
 *   como cancelamento, sem estado de erro). Timeout vira `ApiError` 'timeout'.
 */
export async function getJson(
  url: URL,
  { signal, timeoutMs = REQUEST_TIMEOUT_MS }: GetJsonOptions = {},
): Promise<unknown> {
  signal?.throwIfAborted()

  const timeout = new AbortController()
  const timer = setTimeout(() => timeout.abort(), timeoutMs)
  const combinedSignal = signal
    ? AbortSignal.any([signal, timeout.signal])
    : timeout.signal

  try {
    const response = await fetch(url, {
      signal: combinedSignal,
      headers: { Accept: 'application/json' },
    })

    if (!response.ok) {
      // Pela especificação do Fetch, o sinal passado ao fetch também aborta a
      // leitura do corpo; essa falha propaga e não vira erro HTTP.
      const detail = await readErrorDetail(response)
      throw new ApiError({
        kind: 'http',
        status: response.status,
        message: `HTTP ${response.status} for ${url.pathname}`,
        detail,
      })
    }

    return await readJson(response, url)
  } catch (error) {
    throw classifyFailure(error, { url, signal, timeout: timeout.signal })
  } finally {
    clearTimeout(timer)
  }
}

async function readJson(response: Response, url: URL): Promise<unknown> {
  const text = await response.text()

  try {
    return JSON.parse(text)
  } catch (cause) {
    throw new ApiError({
      kind: 'contract',
      message: `Invalid JSON from ${url.pathname}`,
      cause,
    })
  }
}

/**
 * Extrai o detalhe de um corpo de erro em um dos dois formatos da API.
 * Só a interpretação do corpo é tolerante; falhas de leitura (abort, timeout)
 * são propagadas para `classifyFailure`.
 */
async function readErrorDetail(
  response: Response,
): Promise<string | undefined> {
  const text = await response.text()

  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    return undefined
  }

  const body = apiErrorBodySchema.safeParse(json)
  if (!body.success) return undefined
  return 'detail' in body.data ? body.data.detail : body.data.message
}

function classifyFailure(
  error: unknown,
  context: { url: URL; signal: AbortSignal | undefined; timeout: AbortSignal },
): unknown {
  if (error instanceof ApiError) return error
  if (context.signal?.aborted) return error

  if (context.timeout.aborted) {
    return new ApiError({
      kind: 'timeout',
      message: `Request to ${context.url.pathname} timed out`,
      cause: error,
    })
  }

  return new ApiError({
    kind: 'network',
    message: `Network failure for ${context.url.pathname}`,
    cause: error,
  })
}
