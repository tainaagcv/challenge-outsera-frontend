import styles from './Pagination.module.css'

interface PaginationProps {
  /** Página exibida, 1-based, como devolvida pela API (D-17). */
  currentPage: number
  totalPages: number
  isFirst: boolean
  isLast: boolean
  onPageChange: (page: number) => void
  /** Quantidade de números de página visíveis ao redor da atual. */
  maxVisiblePages?: number
}

function visiblePages(page: number, totalPages: number, max: number) {
  const start = Math.max(
    1,
    Math.min(page - Math.floor(max / 2), totalPages - max + 1),
  )
  const end = Math.min(totalPages, start + max - 1)
  return Array.from({ length: end - start + 1 }, (_, index) => start + index)
}

/**
 * Primeira, anterior, números, próxima e última, como no anexo 2.
 * Recebe só o estado da página exibida (D-17), para nunca divergir da tabela.
 */
export function Pagination({
  currentPage,
  totalPages,
  isFirst,
  isLast,
  onPageChange,
  maxVisiblePages = 5,
}: PaginationProps) {
  return (
    <nav aria-label="Pagination" className={styles.pagination}>
      <ul className={styles.list}>
        <li>
          <button
            type="button"
            aria-label="First page"
            disabled={isFirst}
            onClick={() => onPageChange(1)}
          >
            «
          </button>
        </li>
        <li>
          <button
            type="button"
            aria-label="Previous page"
            disabled={isFirst}
            onClick={() => onPageChange(currentPage - 1)}
          >
            ‹
          </button>
        </li>
        {visiblePages(currentPage, totalPages, maxVisiblePages).map(
          (number) => {
            const isCurrent = number === currentPage
            return (
              <li key={number}>
                <button
                  type="button"
                  aria-label={`Page ${number}`}
                  aria-current={isCurrent ? 'page' : undefined}
                  disabled={isCurrent}
                  onClick={() => onPageChange(number)}
                >
                  {number}
                </button>
              </li>
            )
          },
        )}
        <li>
          <button
            type="button"
            aria-label="Next page"
            disabled={isLast}
            onClick={() => onPageChange(currentPage + 1)}
          >
            ›
          </button>
        </li>
        <li>
          <button
            type="button"
            aria-label="Last page"
            disabled={isLast}
            onClick={() => onPageChange(totalPages)}
          >
            »
          </button>
        </li>
      </ul>
    </nav>
  )
}
