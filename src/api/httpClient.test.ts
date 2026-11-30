import { delay, http, HttpResponse } from 'msw'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  apiUrl,
  legacyServerError,
  problemDetailsError,
} from '../test/fixtures/api'
import { server } from '../test/server'
import { ApiError, isRetryableError } from './ApiError'
import { REQUEST_TIMEOUT_MS } from './config'
import { getJson } from './httpClient'

const endpoint = apiUrl('/yearsWithMultipleWinners')
const url = new URL(endpoint)

/** Handler que nunca responde e expõe o sinal da requisição recebida. */
function pendingRequest() {
  const received: { signal?: AbortSignal } = {}
  server.use(
    http.get(endpoint, async ({ request }) => {
      received.signal = request.signal
      await delay('infinite')
      return HttpResponse.json({})
    }),
  )
  return received
}

/**
 * Acompanha só o timer de timeout criado pelo `getJson` (o de 10 s).
 * Não usa `vi.getTimerCount()`: o MSW mantém timers próprios para o handler pendente.
 */
function trackRequestTimeoutTimer() {
  const setTimeoutSpy = vi.spyOn(globalThis, 'setTimeout')
  const clearTimeoutSpy = vi.spyOn(globalThis, 'clearTimeout')

  return {
    wasCleared() {
      const index = setTimeoutSpy.mock.calls.findIndex(
        ([, ms]) => ms === REQUEST_TIMEOUT_MS,
      )
      const timerId: unknown = setTimeoutSpy.mock.results[index]?.value
      return (
        timerId !== undefined &&
        clearTimeoutSpy.mock.calls.some(([id]) => id === timerId)
      )
    },
  }
}

/** Resposta cujo corpo nunca termina; `bodyRead.started` indica que alguém começou a lê-lo. */
function stalledBodyResponse(status: number) {
  const bodyRead = { started: false }
  server.use(
    http.get(
      endpoint,
      () =>
        new HttpResponse(
          new ReadableStream(
            {
              pull() {
                bodyRead.started = true
                return new Promise<void>(() => {})
              },
            },
            { highWaterMark: 0 },
          ),
          { status, headers: { 'Content-Type': 'application/json' } },
        ),
    ),
  )
  return bodyRead
}

async function untilBodyReadStarts(bodyRead: { started: boolean }) {
  for (let attempt = 0; attempt < 50 && !bodyRead.started; attempt += 1) {
    await vi.advanceTimersByTimeAsync(0)
  }
  expect(bodyRead.started, 'a leitura do corpo deveria ter começado').toBe(true)
}

async function untilReceived(received: { signal?: AbortSignal }) {
  for (let attempt = 0; attempt < 50 && !received.signal; attempt += 1) {
    await vi.advanceTimersByTimeAsync(0)
  }
  expect(
    received.signal,
    'a requisição deveria ter chegado ao handler',
  ).toBeDefined()
  return received.signal as AbortSignal
}

describe('getJson', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it('returns the parsed JSON body', async () => {
    server.use(http.get(endpoint, () => HttpResponse.json({ years: [] })))

    await expect(getJson(url)).resolves.toEqual({ years: [] })
  })

  it('normalizes problem+json errors without exposing them as the message', async () => {
    server.use(
      http.get(endpoint, () =>
        HttpResponse.json(problemDetailsError, {
          status: 400,
          headers: { 'Content-Type': 'application/problem+json' },
        }),
      ),
    )

    const error = await getJson(url).catch((caught: unknown) => caught)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({
      kind: 'http',
      status: 400,
      retryable: false,
      detail: problemDetailsError.detail,
    })
    expect((error as ApiError).message).not.toContain(
      problemDetailsError.detail,
    )
  })

  it('normalizes ApiErrorResponse errors', async () => {
    server.use(
      http.get(endpoint, () =>
        HttpResponse.json(legacyServerError, { status: 500 }),
      ),
    )

    await expect(getJson(url)).rejects.toMatchObject({
      kind: 'http',
      status: 500,
      retryable: true,
      detail: legacyServerError.message,
    })
  })

  it('keeps an HTTP error when the error body is not JSON', async () => {
    server.use(
      http.get(
        endpoint,
        () => new HttpResponse('Bad gateway', { status: 502 }),
      ),
    )

    await expect(getJson(url)).rejects.toMatchObject({
      kind: 'http',
      status: 502,
      detail: undefined,
    })
  })

  it.each([
    [404, false],
    [408, true],
    [429, true],
    [503, true],
  ])('marks HTTP %i as retryable: %s', async (status, retryable) => {
    server.use(http.get(endpoint, () => HttpResponse.json({}, { status })))

    await expect(getJson(url)).rejects.toMatchObject({
      kind: 'http',
      status,
      retryable,
    })
  })

  it('classifies network failures as retryable', async () => {
    server.use(http.get(endpoint, () => HttpResponse.error()))

    await expect(getJson(url)).rejects.toMatchObject({
      kind: 'network',
      retryable: true,
    })
  })

  it('classifies a non-JSON success body as a contract error', async () => {
    server.use(http.get(endpoint, () => HttpResponse.text('<html>')))

    await expect(getJson(url)).rejects.toMatchObject({
      kind: 'contract',
      retryable: false,
    })
  })

  describe('timeout (D-16, CA-63)', () => {
    it('uses a 10 second limit', () => {
      expect(REQUEST_TIMEOUT_MS).toBe(10_000)
    })

    it('aborts the in-flight request after exactly 10 s and reports a timeout', async () => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
      const received = pendingRequest()

      const result = getJson(url).catch((caught: unknown) => caught)
      const requestSignal = await untilReceived(received)

      await vi.advanceTimersByTimeAsync(REQUEST_TIMEOUT_MS - 1)
      expect(requestSignal.aborted).toBe(false)

      await vi.advanceTimersByTimeAsync(1)
      expect(requestSignal.aborted).toBe(true)

      const error = await result
      expect(error).toBeInstanceOf(ApiError)
      expect(error).toMatchObject({ kind: 'timeout', retryable: true })
    })

    it('clears the timer when the request completes', async () => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
      server.use(http.get(endpoint, () => HttpResponse.json({ years: [] })))
      const timeoutTimer = trackRequestTimeoutTimer()

      await getJson(url)

      expect(timeoutTimer.wasCleared()).toBe(true)
    })
  })

  describe('abort while reading the response body', () => {
    it.each([500, 200])(
      'reports a timeout, not an HTTP error, when the HTTP %i body stalls',
      async (status) => {
        vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
        const bodyRead = stalledBodyResponse(status)

        const result = getJson(url).catch((caught: unknown) => caught)
        await untilBodyReadStarts(bodyRead)
        await vi.advanceTimersByTimeAsync(REQUEST_TIMEOUT_MS)

        const error = await result
        expect(error).toBeInstanceOf(ApiError)
        expect(error).toMatchObject({ kind: 'timeout', status: undefined })
      },
    )

    it('propagates a caller abort during an error body read', async () => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
      const bodyRead = stalledBodyResponse(500)
      const controller = new AbortController()

      const result = getJson(url, { signal: controller.signal }).catch(
        (caught: unknown) => caught,
      )
      await untilBodyReadStarts(bodyRead)
      controller.abort()

      const error = await result
      expect(error).not.toBeInstanceOf(ApiError)
      expect(error).toMatchObject({ name: 'AbortError' })
    })
  })

  describe('cancellation by the caller (CA-64)', () => {
    it('propagates the abort without turning it into an ApiError and releases the timer', async () => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
      const received = pendingRequest()
      const controller = new AbortController()
      const timeoutTimer = trackRequestTimeoutTimer()

      const result = getJson(url, { signal: controller.signal }).catch(
        (caught: unknown) => caught,
      )
      const requestSignal = await untilReceived(received)

      controller.abort()
      const error = await result

      expect(requestSignal.aborted).toBe(true)
      expect(error).not.toBeInstanceOf(ApiError)
      expect(error).toMatchObject({ name: 'AbortError' })
      expect(timeoutTimer.wasCleared()).toBe(true)
    })

    it('does not send a request when the signal is already aborted', async () => {
      const handler = vi.fn(() => HttpResponse.json({}))
      server.use(http.get(endpoint, handler))
      const controller = new AbortController()
      controller.abort()

      await expect(
        getJson(url, { signal: controller.signal }),
      ).rejects.toMatchObject({ name: 'AbortError' })
      expect(handler).not.toHaveBeenCalled()
    })
  })
})

describe('isRetryableError', () => {
  it('is true only for retryable ApiErrors', () => {
    expect(
      isRetryableError(new ApiError({ kind: 'network', message: 'x' })),
    ).toBe(true)
    expect(
      isRetryableError(new ApiError({ kind: 'contract', message: 'x' })),
    ).toBe(false)
    expect(isRetryableError(new Error('x'))).toBe(false)
  })
})
