import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { ZodError } from 'zod'
import {
  apiUrl,
  moviesPage,
  producerIntervals,
  studiosWithWinCount,
  winnersOf1990,
  yearsWithMultipleWinners,
} from '../test/fixtures/api'
import { server } from '../test/server'
import { ApiError } from './ApiError'
import {
  fetchMoviesPage,
  fetchProducerIntervals,
  fetchStudiosWithWinCount,
  fetchWinnersByYear,
  fetchYearsWithMultipleWinners,
} from './moviesApi'

/** Registra um handler que responde `body` e guarda as URLs recebidas. */
type JsonBody = Parameters<typeof HttpResponse.json>[0]

function respondWith(path: string, body: JsonBody) {
  const requests: URL[] = []
  server.use(
    http.get(apiUrl(path), ({ request }) => {
      requests.push(new URL(request.url))
      return HttpResponse.json(body)
    }),
  )
  return requests
}

describe('fetchMoviesPage', () => {
  it('requests the page with the given size and returns the validated page', async () => {
    const requests = respondWith('', moviesPage)

    const page = await fetchMoviesPage({ page: 0, size: 15 })

    expect(requests[0]?.searchParams.toString()).toBe('page=0&size=15')
    expect(page.content).toHaveLength(3)
    expect(page).toMatchObject({
      totalElements: 206,
      totalPages: 14,
      first: true,
    })
    expect(page).not.toHaveProperty('pageable')
  })

  it('sends year and winner filters together', async () => {
    const requests = respondWith('', moviesPage)

    await fetchMoviesPage({ page: 2, size: 15, year: 1986, winner: true })

    expect(Object.fromEntries(requests[0]?.searchParams ?? [])).toEqual({
      page: '2',
      size: '15',
      year: '1986',
      winner: 'true',
    })
  })

  it('sends winner=false, which differs from omitting the filter', async () => {
    const requests = respondWith('', moviesPage)

    await fetchMoviesPage({ page: 0, size: 15, winner: false })

    expect(requests[0]?.searchParams.get('winner')).toBe('false')
  })

  it.each([
    ['a negative page', { page: -1, size: 15 }],
    ['a fractional page', { page: 1.5, size: 15 }],
    ['size zero', { page: 0, size: 0 }],
    ['size above the client limit', { page: 0, size: 101 }],
    ['a year with fewer than 4 digits', { page: 0, size: 15, year: 198 }],
    ['a year with more than 4 digits', { page: 0, size: 15, year: 10_000 }],
    ['a non-numeric year', { page: 0, size: 15, year: Number.NaN }],
  ])('rejects %s without sending a request (CA-62)', async (_, params) => {
    const handler = vi.fn(() => HttpResponse.json(moviesPage))
    server.use(http.get(apiUrl(''), handler))

    await expect(fetchMoviesPage(params)).rejects.toBeInstanceOf(ZodError)
    expect(handler).not.toHaveBeenCalled()
  })

  it('rejects a response that breaks the contract (CA-60)', async () => {
    respondWith('', { ...moviesPage, content: [{ id: '1', title: 42 }] })

    const error = await fetchMoviesPage({ page: 0, size: 15 }).catch(
      (caught: unknown) => caught,
    )

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ kind: 'contract', retryable: false })
  })
})

describe('dashboard endpoints', () => {
  it('fetches years with multiple winners', async () => {
    respondWith('/yearsWithMultipleWinners', yearsWithMultipleWinners)

    await expect(fetchYearsWithMultipleWinners()).resolves.toEqual(
      yearsWithMultipleWinners,
    )
  })

  it('fetches every studio as returned by the API', async () => {
    respondWith('/studiosWithWinCount', studiosWithWinCount)

    const { studios } = await fetchStudiosWithWinCount()

    expect(studios).toHaveLength(5)
  })

  it('fetches producer intervals keeping min and max arrays', async () => {
    respondWith('/maxMinWinIntervalForProducers', producerIntervals)

    await expect(fetchProducerIntervals()).resolves.toEqual(producerIntervals)
  })

  it('treats winnersByYear as an array, as in the OpenAPI (DV-01)', async () => {
    const requests = respondWith('/winnersByYear', winnersOf1990)

    const winners = await fetchWinnersByYear(1990)

    expect(requests[0]?.searchParams.get('year')).toBe('1990')
    expect(winners.map((movie) => movie.title)).toEqual([
      'The Adventures of Ford Fairlane',
      "Ghosts Can't Do It",
    ])
  })

  it('returns an empty list for a year without winners', async () => {
    respondWith('/winnersByYear', [])

    await expect(fetchWinnersByYear(2007)).resolves.toEqual([])
  })

  it('rejects the single-object shape shown in the PDF', async () => {
    respondWith('/winnersByYear', winnersOf1990[0])

    await expect(fetchWinnersByYear(1990)).rejects.toMatchObject({
      kind: 'contract',
    })
  })

  it('rejects an invalid year without sending a request', async () => {
    const handler = vi.fn(() => HttpResponse.json([]))
    server.use(http.get(apiUrl('/winnersByYear'), handler))

    await expect(fetchWinnersByYear(90)).rejects.toBeInstanceOf(ZodError)
    expect(handler).not.toHaveBeenCalled()
  })

  it('passes the caller signal through to the request', async () => {
    respondWith('/studiosWithWinCount', studiosWithWinCount)
    const controller = new AbortController()
    controller.abort()

    await expect(
      fetchStudiosWithWinCount(controller.signal),
    ).rejects.toMatchObject({ name: 'AbortError' })
  })
})
