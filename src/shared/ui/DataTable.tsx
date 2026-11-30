import { useId, type ReactNode } from 'react'
import styles from './DataTable.module.css'

export interface Column<Row> {
  header: string
  cell: (row: Row) => ReactNode
}

interface DataTableProps<Row> {
  /** Nome acessível da tabela. */
  caption: string
  /** Esconde a legenda visualmente quando o título do painel já a mostra. */
  captionHidden?: boolean
  columns: readonly Column<Row>[]
  rows: readonly Row[]
  getRowKey: (row: Row) => string | number
}

export function DataTable<Row>({
  caption,
  captionHidden = false,
  columns,
  rows,
  getRowKey,
}: DataTableProps<Row>) {
  const captionId = useId()

  return (
    // Focável para que a rolagem horizontal (D-09) funcione pelo teclado.
    <div
      className={styles.scroll}
      role="region"
      aria-labelledby={captionId}
      tabIndex={0}
    >
      <table className={styles.table}>
        <caption
          id={captionId}
          className={captionHidden ? 'visually-hidden' : styles.caption}
        >
          {caption}
        </caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.header} scope="col">
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={getRowKey(row)}>
              {columns.map((column) => (
                <td key={column.header}>{column.cell(row)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
