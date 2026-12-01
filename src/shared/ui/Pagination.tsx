import type { ReactNode } from 'react'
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

interface PageButtonProps {
  label: string
  unavailable: boolean
  isCurrent?: boolean
  onActivate: () => void
  children: ReactNode
}

/**
 * Indisponível via `aria-disabled` (não `disabled`): o botão continua focável e
 * não tira o foco de quem acabou de ativá-lo pelo teclado (D-17).
 */
function PageButton({
  label,
  unavailable,
  isCurrent = false,
  onActivate,
  children,
}: PageButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-current={isCurrent ? 'page' : undefined}
      aria-disabled={unavailable || undefined}
      onClick={() => {
        if (!unavailable) onActivate()
      }}
    >
      {children}
    </button>
  )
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
          <PageButton
            label="First page"
            unavailable={isFirst}
            onActivate={() => onPageChange(1)}
          >
            «
          </PageButton>
        </li>
        <li>
          <PageButton
            label="Previous page"
            unavailable={isFirst}
            onActivate={() => onPageChange(currentPage - 1)}
          >
            ‹
          </PageButton>
        </li>
        {visiblePages(currentPage, totalPages, maxVisiblePages).map(
          (number) => (
            <li key={number}>
              <PageButton
                label={`Page ${number}`}
                unavailable={number === currentPage}
                isCurrent={number === currentPage}
                onActivate={() => onPageChange(number)}
              >
                {number}
              </PageButton>
            </li>
          ),
        )}
        <li>
          <PageButton
            label="Next page"
            unavailable={isLast}
            onActivate={() => onPageChange(currentPage + 1)}
          >
            ›
          </PageButton>
        </li>
        <li>
          <PageButton
            label="Last page"
            unavailable={isLast}
            onActivate={() => onPageChange(totalPages)}
          >
            »
          </PageButton>
        </li>
      </ul>
    </nav>
  )
}
