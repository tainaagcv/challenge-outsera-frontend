import { useId } from 'react'
import styles from './MovieFilters.module.css'

interface WinnerFilterProps {
  /** `undefined` = todos; `false` filtra perdedores (D-04). */
  winner: boolean | undefined
  onApply: (winner: boolean | undefined) => void
}

const toValue = (winner: boolean | undefined) =>
  winner === undefined ? '' : String(winner)

/** Aplicado imediatamente, sem debounce (D-04). */
export function WinnerFilter({ winner, onApply }: WinnerFilterProps) {
  const selectId = useId()

  return (
    <>
      <label htmlFor={selectId} className="visually-hidden">
        Filter by winner
      </label>
      <select
        id={selectId}
        className={styles.control}
        value={toValue(winner)}
        onChange={(event) => {
          const { value } = event.target
          onApply(value === '' ? undefined : value === 'true')
        }}
      >
        <option value="">Yes/No</option>
        <option value="true">Yes</option>
        <option value="false">No</option>
      </select>
    </>
  )
}
