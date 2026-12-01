import { useEffect, useEffectEvent, useId, useState } from 'react'
import { parseYearInput } from '../../shared/yearInput'
import { useDebouncedValue } from './useDebouncedValue'
import styles from './MovieFilters.module.css'

/** D-05: espera de digitação antes de aplicar; não é o timeout HTTP (D-16). */
export const YEAR_FILTER_DEBOUNCE_MS = 300

interface YearFilterProps {
  /** Ano aplicado (vindo da URL). */
  year: number | undefined
  onApply: (year: number | undefined) => void
}

const toText = (year: number | undefined) =>
  year === undefined ? '' : String(year)

export function YearFilter({ year, onApply }: YearFilterProps) {
  const inputId = useId()
  const errorId = useId()
  const [draft, setDraft] = useState(() => toText(year))
  const [appliedYear, setAppliedYear] = useState(year)

  // A URL mudou por fora (voltar/avançar, link): o campo passa a refletir o filtro aplicado.
  if (year !== appliedYear) {
    setAppliedYear(year)
    if ((parseYearInput(draft) ?? undefined) !== year) setDraft(toText(year))
  }

  const debouncedDraft = useDebouncedValue(draft, YEAR_FILTER_DEBOUNCE_MS)
  const isSettled = debouncedDraft === draft
  const isBlank = draft.trim() === ''
  // D-05: a validação aparece quando a digitação para; some enquanto o usuário digita.
  const error =
    isSettled && !isBlank && parseYearInput(draft) === null
      ? 'Enter a 4-digit year.'
      : null

  const applyDraft = useEffectEvent((value: string) => {
    if (value.trim() === '') {
      if (year !== undefined) onApply(undefined)
      return
    }
    const parsed = parseYearInput(value)
    // Entrada inválida: sem requisição; a lista mantém o último filtro aplicado.
    if (parsed !== null && parsed !== year) onApply(parsed)
  })

  useEffect(() => {
    applyDraft(debouncedDraft)
  }, [debouncedDraft])

  return (
    <>
      <label htmlFor={inputId} className="visually-hidden">
        Filter by year
      </label>
      <input
        id={inputId}
        className={styles.control}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder="Filter by year"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        aria-invalid={error !== null}
        aria-describedby={error ? errorId : undefined}
      />
      {/* Região polite sempre presente (NF-44): o texto muda dentro dela. */}
      <p id={errorId} className={styles.error} role="status">
        {error}
      </p>
    </>
  )
}
