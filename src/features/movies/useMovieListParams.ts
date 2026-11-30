import { useEffect } from 'react'
import { useSearchParams } from 'react-router'
import {
  parseMovieListParams,
  toSearchParams,
  type MovieListParams,
} from './movieListParams'

/**
 * A URL é a fonte de verdade da lista (ADR-0003). Parâmetros inválidos são
 * normalizados com `replace`, sem gerar entrada redundante no histórico (CA-51).
 */
export function useMovieListParams() {
  const [searchParams, setSearchParams] = useSearchParams()
  const params = parseMovieListParams(searchParams)
  const canonical = toSearchParams(params).toString()
  const isCanonical = canonical === searchParams.toString()

  useEffect(() => {
    if (!isCanonical) setSearchParams(canonical, { replace: true })
  }, [isCanonical, canonical, setSearchParams])

  function update(next: MovieListParams) {
    setSearchParams(toSearchParams(next))
  }

  return { params, update }
}
