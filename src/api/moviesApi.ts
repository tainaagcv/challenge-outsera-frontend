import type { z } from 'zod'
import { ApiError } from './ApiError'
import { API_BASE_URL } from './config'
import { getJson } from './httpClient'
import {
  moviePageParamsSchema,
  moviePageSchema,
  producerIntervalsSchema,
  studiosWithWinCountSchema,
  winnersByYearSchema,
  yearSchema,
  yearsWithMultipleWinnersSchema,
  type Movie,
  type MoviePage,
  type MoviePageParams,
  type ProducerIntervals,
  type StudiosWithWinCount,
  type YearsWithMultipleWinners,
} from './schemas'

type QueryParams = Record<string, string | number | boolean | undefined>

function buildUrl(path: string, params: QueryParams = {}): URL {
  const url = new URL(`${API_BASE_URL}${path}`)
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) url.searchParams.set(key, String(value))
  }
  return url
}

async function request<Schema extends z.ZodType>(
  schema: Schema,
  url: URL,
  signal?: AbortSignal,
): Promise<z.infer<Schema>> {
  const body = await getJson(url, { signal })
  const result = schema.safeParse(body)

  if (!result.success) {
    throw new ApiError({
      kind: 'contract',
      message: `Unexpected response shape from ${url.pathname}`,
      cause: result.error,
    })
  }

  return result.data
}

/**
 * Parâmetros inválidos são erro de programação e nunca chegam à API (CA-62).
 * `async` para que o `ZodError` saia como Promise rejeitada, como os demais erros.
 */
export async function fetchMoviesPage(
  params: MoviePageParams,
  signal?: AbortSignal,
): Promise<MoviePage> {
  const { page, size, year, winner } = moviePageParamsSchema.parse(params)
  return request(
    moviePageSchema,
    buildUrl('', { page, size, year, winner }),
    signal,
  )
}

export function fetchYearsWithMultipleWinners(
  signal?: AbortSignal,
): Promise<YearsWithMultipleWinners> {
  return request(
    yearsWithMultipleWinnersSchema,
    buildUrl('/yearsWithMultipleWinners'),
    signal,
  )
}

export function fetchStudiosWithWinCount(
  signal?: AbortSignal,
): Promise<StudiosWithWinCount> {
  return request(
    studiosWithWinCountSchema,
    buildUrl('/studiosWithWinCount'),
    signal,
  )
}

export function fetchProducerIntervals(
  signal?: AbortSignal,
): Promise<ProducerIntervals> {
  return request(
    producerIntervalsSchema,
    buildUrl('/maxMinWinIntervalForProducers'),
    signal,
  )
}

export async function fetchWinnersByYear(
  year: number,
  signal?: AbortSignal,
): Promise<Movie[]> {
  return request(
    winnersByYearSchema,
    buildUrl('/winnersByYear', { year: yearSchema.parse(year) }),
    signal,
  )
}
