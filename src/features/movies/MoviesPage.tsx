import { retryHandler } from '../../api/retry'
import type { Movie } from '../../api/schemas'
import { pageTitle } from '../../shared/pageTitle'
import { DataTable, type Column } from '../../shared/ui/DataTable'
import { Pagination } from '../../shared/ui/Pagination'
import { QueryState } from '../../shared/ui/QueryState'
import { PAGE_SIZE, toApiParams, type MovieListParams } from './movieListParams'
import styles from './MoviesPage.module.css'
import { useMoviesPage } from './moviesQueries'
import { useMovieListParams } from './useMovieListParams'
import { WinnerFilter } from './WinnerFilter'
import { YearFilter } from './YearFilter'

export function MoviesPage() {
  const { params, update } = useMovieListParams()
  const query = useMoviesPage(toApiParams(params))
  const data = query.data
  const isEmpty = data?.content.length === 0
  /**
   * Número da página pedida quando ela não existe (há filmes, mas não nesta
   * página); `null` caso contrário — inclusive para consulta sem resultado (CA-52).
   */
  const missingPage =
    data && data.content.length === 0 && data.totalElements > 0
      ? data.number + 1
      : null

  const goToPage = (page: number) => update({ ...params, page })

  /** Mudança de filtro volta à página 1 numa única navegação (CA-49). */
  const applyFilters = (filters: Pick<MovieListParams, 'year' | 'winner'>) => {
    const { year, winner } = {
      year: params.year,
      winner: params.winner,
      ...filters,
    }
    update({
      page: 1,
      ...(year !== undefined && { year }),
      ...(winner !== undefined && { winner }),
    })
  }

  const columns: Column<Movie>[] = [
    { header: 'ID', cell: (movie) => movie.id },
    {
      header: 'Year',
      cell: (movie) => movie.year,
      filter: (
        <YearFilter
          year={params.year}
          onApply={(year) => applyFilters({ year })}
        />
      ),
    },
    { header: 'Title', cell: (movie) => movie.title },
    {
      header: 'Winner?',
      cell: (movie) => (movie.winner ? 'Yes' : 'No'),
      filter: (
        <WinnerFilter
          winner={params.winner}
          onApply={(winner) => applyFilters({ winner })}
        />
      ),
    },
  ]

  return (
    <>
      <title>{pageTitle('List movies')}</title>
      <h1 className={styles.title}>List movies</h1>
      {/* "Updating…" fica fora do trecho com aria-busy, para ser anunciado. */}
      {query.isPlaceholderData && (
        <p role="status" className={styles.updating}>
          Updating…
        </p>
      )}
      {/* A tabela fica sempre visível para que os filtros do cabeçalho (anexo 2)
          continuem disponíveis com lista vazia, erro ou carregamento. Só o
          <tbody> recebe aria-busy: filtros e validação seguem anunciáveis. */}
      <DataTable
        // Descreve os dados exibidos (que podem ser os anteriores durante o
        // carregamento). Sem linhas (filtro vazio ou página inexistente), só
        // "Movies": "page 1 of 0" ou "page 99 of 14" não descreveria a tela.
        caption={
          data && !isEmpty
            ? `Movies, page ${data.number + 1} of ${data.totalPages}`
            : 'Movies'
        }
        captionHidden
        columns={columns}
        rows={data?.content ?? []}
        getRowKey={(movie) => movie.id}
        busy={query.isPlaceholderData}
        // Primeiro carregamento e troca de filtro: esqueleto no lugar das linhas (D-19).
        loadingRows={query.isPending ? PAGE_SIZE : undefined}
      />
      <QueryState
        status={query.status}
        placeholder={null}
        isEmpty={isEmpty}
        emptyMessage={
          missingPage === null
            ? 'No movies found.'
            : `Page ${missingPage} does not exist.`
        }
        errorMessage="Unable to load movies."
        onRetry={retryHandler(query)}
      >
        {data && (
          <Pagination
            currentPage={data.number + 1}
            totalPages={data.totalPages}
            isFirst={data.first}
            isLast={data.last}
            onPageChange={goToPage}
          />
        )}
      </QueryState>
      {missingPage !== null && (
        <button
          type="button"
          className={styles.firstPage}
          onClick={() => goToPage(1)}
        >
          Go to the first page
        </button>
      )}
    </>
  )
}
