import { z } from 'zod'
import { MAX_PAGE_SIZE } from './config'

const integer = z.number().int()
const nonNegativeInteger = integer.min(0)

/** Ano aceito pelo cliente: inteiro positivo de 4 dígitos (D-05, D-07). */
export const yearSchema = integer.min(1000).max(9999)

export const movieSchema = z.object({
  id: integer,
  year: integer,
  title: z.string(),
  studios: z.array(z.string()),
  producers: z.array(z.string()),
  winner: z.boolean(),
})

/** Só os campos de paginação que a interface usa; `sort` e `pageable` são ignorados. */
export const moviePageSchema = z.object({
  content: z.array(movieSchema),
  totalElements: nonNegativeInteger,
  totalPages: nonNegativeInteger,
  number: nonNegativeInteger,
  size: integer.min(1),
  first: z.boolean(),
  last: z.boolean(),
})

export const yearsWithMultipleWinnersSchema = z.object({
  years: z.array(z.object({ year: integer, winnerCount: integer })),
})

export const studiosWithWinCountSchema = z.object({
  studios: z.array(z.object({ name: z.string(), winCount: integer })),
})

const producerIntervalSchema = z.object({
  producer: z.string(),
  interval: integer,
  previousWin: integer,
  followingWin: integer,
})

export const producerIntervalsSchema = z.object({
  min: z.array(producerIntervalSchema),
  max: z.array(producerIntervalSchema),
})

export const winnersByYearSchema = z.array(movieSchema)

/** Os dois formatos de erro da API (docs/specs/api-contracts.md §4). */
export const apiErrorBodySchema = z.union([
  z.object({ status: z.number(), detail: z.string() }), // RFC 9457 problem+json
  z.object({ status: z.string(), message: z.string() }), // ApiErrorResponse
])

export const moviePageParamsSchema = z.object({
  page: nonNegativeInteger,
  size: integer.min(1).max(MAX_PAGE_SIZE),
  year: yearSchema.optional(),
  winner: z.boolean().optional(),
})

export type Movie = z.infer<typeof movieSchema>
export type MoviePage = z.infer<typeof moviePageSchema>
export type MoviePageParams = z.infer<typeof moviePageParamsSchema>
export type YearsWithMultipleWinners = z.infer<
  typeof yearsWithMultipleWinnersSchema
>
export type StudiosWithWinCount = z.infer<typeof studiosWithWinCountSchema>
export type ProducerIntervals = z.infer<typeof producerIntervalsSchema>
export type ProducerInterval = z.infer<typeof producerIntervalSchema>
