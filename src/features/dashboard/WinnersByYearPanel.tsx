import { useId, useState, type FormEvent } from 'react'
import { retryHandler } from '../../api/retry'
import type { Movie } from '../../api/schemas'
import { DataTable, type Column } from '../../shared/ui/DataTable'
import { Panel } from '../../shared/ui/Panel'
import { QueryState } from '../../shared/ui/QueryState'
import { parseYearInput } from '../../shared/yearInput'
import { useWinnersByYear } from './dashboardQueries'
import styles from './WinnersByYearPanel.module.css'

const TITLE = 'List movie winners by year'

const columns: Column<Movie>[] = [
  { header: 'Id', cell: (row) => row.id },
  { header: 'Year', cell: (row) => row.year },
  { header: 'Title', cell: (row) => row.title },
]

export function WinnersByYearPanel() {
  const inputId = useId()
  const errorId = useId()
  const [draft, setDraft] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)
  const [year, setYear] = useState<number | null>(null)
  const query = useWinnersByYear(year)

  /** Campo em branco reseta a busca: sem resultados, sem validação, sem requisição. */
  function resetSearch() {
    setValidationError(null)
    setYear(null)
  }

  function handleChange(value: string) {
    setDraft(value)
    if (value.trim() === '') resetSearch()
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (draft.trim() === '') {
      resetSearch()
      return
    }

    const parsed = parseYearInput(draft)

    if (parsed === null) {
      setValidationError('Enter a 4-digit year, for example 1990.')
      return
    }

    setValidationError(null)
    setYear(parsed)
  }

  return (
    <Panel title={TITLE}>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <label htmlFor={inputId} className="visually-hidden">
          Search by year
        </label>
        <input
          id={inputId}
          className={styles.input}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="Search by year"
          value={draft}
          onChange={(event) => handleChange(event.target.value)}
          aria-invalid={validationError !== null}
          aria-describedby={validationError ? errorId : undefined}
        />
        <button type="submit" className={styles.button}>
          <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16">
            <circle
              cx="7"
              cy="7"
              r="5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
            <line
              x1="11"
              y1="11"
              x2="15"
              y2="15"
              stroke="currentColor"
              strokeWidth="2"
            />
          </svg>
          <span className="visually-hidden">Search</span>
        </button>
      </form>
      {/* Região polite sempre presente (NF-44): o texto muda dentro dela. */}
      <p id={errorId} className={styles.validation} role="status">
        {validationError}
      </p>

      {year === null ? (
        <p className={styles.hint}>Search for a year to see its winners.</p>
      ) : (
        <QueryState
          status={query.status}
          isEmpty={query.data?.length === 0}
          emptyMessage={`No winners found for ${year}.`}
          errorMessage={`Unable to load winners for ${year}.`}
          onRetry={retryHandler(query)}
        >
          <DataTable
            caption={`Winners of ${year}`}
            captionHidden
            columns={columns}
            rows={query.data ?? []}
            getRowKey={(row) => row.id}
          />
        </QueryState>
      )}
    </Panel>
  )
}
