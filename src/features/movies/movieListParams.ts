import type { MoviePageParams } from '../../api/schemas'
import { parseYearInput } from '../../shared/yearInput'

/** D-02: tamanho de página fixo. */
export const PAGE_SIZE = 15

/** Estado da lista na URL (ADR-0003). `page` é 1-based (D-03). */
export interface MovieListParams {
  page: number
  year?: number
  /** `false` filtra perdedores; ausente = todos (D-04). */
  winner?: boolean
}

const POSITIVE_INTEGER = /^[1-9]\d*$/

/**
 * Maior página aceita na URL: limite de int32 (2^31 − 1), o tipo de `page` na API.
 * Acima disso o número perde precisão ou estoura o parâmetro; tratamos como página 1.
 */
export const MAX_PAGE = 2_147_483_647

function parsePage(raw: string): number {
  if (!POSITIVE_INTEGER.test(raw)) return 1
  const page = Number(raw)
  return page <= MAX_PAGE ? page : 1
}

/** Lê a URL normalizando valores inválidos: página 1 e filtros removidos (CA-51). */
export function parseMovieListParams(search: URLSearchParams): MovieListParams {
  const rawPage = search.get('page') ?? ''
  const year = parseYearInput(search.get('year') ?? '')
  const rawWinner = search.get('winner')

  return {
    page: parsePage(rawPage),
    ...(year !== null && { year }),
    ...(rawWinner === 'true' && { winner: true }),
    ...(rawWinner === 'false' && { winner: false }),
  }
}

/** Forma canônica: só parâmetros conhecidos e válidos; página 1 omitida. */
export function toSearchParams({
  page,
  year,
  winner,
}: MovieListParams): URLSearchParams {
  const search = new URLSearchParams()
  if (page > 1) search.set('page', String(page))
  if (year !== undefined) search.set('year', String(year))
  if (winner !== undefined) search.set('winner', String(winner))
  return search
}

/** Converte para a API: índice de página 0-based e tamanho fixo (D-02, D-03). */
export function toApiParams({
  page,
  year,
  winner,
}: MovieListParams): MoviePageParams {
  return {
    page: page - 1,
    size: PAGE_SIZE,
    ...(year !== undefined && { year }),
    ...(winner !== undefined && { winner }),
  }
}
