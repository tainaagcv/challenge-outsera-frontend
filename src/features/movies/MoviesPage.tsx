import { retryHandler } from '../../api/retry'
import type { Movie } from '../../api/schemas'
import { DataTable, type Column } from '../../shared/ui/DataTable'
import { Pagination } from '../../shared/ui/Pagination'
import { QueryState } from '../../shared/ui/QueryState'
import { toApiParams } from './movieListParams'
import styles from './MoviesPage.module.css'
import { useMoviesPage } from './moviesQueries'
import { useMovieListParams } from './useMovieListParams'

const columns: Column<Movie>[] = [
  { header: 'ID', cell: (movie) => movie.id },
  { header: 'Year', cell: (movie) => movie.year },
  { header: 'Title', cell: (movie) => movie.title },
  { header: 'Winner?', cell: (movie) => (movie.winner ? 'Yes' : 'No') },
]

export function MoviesPage() {
  const { params, update } = useMovieListParams()
  const query = useMoviesPage(toApiParams(params))
  const data = query.data
  const isEmpty = data?.content.length === 0
  const goToPage = (page: number) => update({ ...params, page })

  return (
    <>
      <h1 className={styles.title}>List movies</h1>
      <QueryState
        status={query.status}
        isEmpty={isEmpty}
        emptyMessage="No movies found."
        errorMessage="Unable to load movies."
        onRetry={retryHandler(query)}
      >
        {data && (
          <div aria-busy={query.isPlaceholderData}>
            {query.isPlaceholderData && (
              <p role="status" className={styles.updating}>
                Updating…
              </p>
            )}
            <DataTable
              // Descreve os dados exibidos (que podem ser os anteriores durante o carregamento).
              caption={`Movies, page ${data.number + 1} of ${data.totalPages}`}
              captionHidden
              columns={columns}
              rows={data.content}
              getRowKey={(movie) => movie.id}
            />
            <Pagination
              currentPage={data.number + 1}
              totalPages={data.totalPages}
              isFirst={data.first}
              isLast={data.last}
              onPageChange={goToPage}
            />
          </div>
        )}
      </QueryState>
      {isEmpty && params.page > 1 && (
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
