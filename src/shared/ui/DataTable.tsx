import { useId, type ReactNode } from 'react'
import styles from './DataTable.module.css'

export interface Column<Row> {
  header: string
  cell: (row: Row) => ReactNode
  /**
   * Controle exibido abaixo do título da coluna (ex.: filtro do anexo 2), numa
   * segunda linha do cabeçalho, para não entrar no nome acessível do `<th>`.
   */
  filter?: ReactNode
}

interface DataTableProps<Row> {
  /** Nome acessível da tabela. */
  caption: string
  /** Esconde a legenda visualmente quando o título do painel já a mostra. */
  captionHidden?: boolean
  columns: readonly Column<Row>[]
  rows: readonly Row[]
  getRowKey: (row: Row) => string | number
  /** Marca só as linhas de dados como em atualização (`aria-busy` no `<tbody>`). */
  busy?: boolean
}

export function DataTable<Row>({
  caption,
  captionHidden = false,
  columns,
  rows,
  getRowKey,
  busy = false,
}: DataTableProps<Row>) {
  const captionId = useId()
  const hasFilters = columns.some((column) => column.filter !== undefined)

  return (
    // Focável para que a rolagem horizontal (D-09) funcione pelo teclado.
    <div
      className={styles.scroll}
      role="region"
      aria-labelledby={captionId}
      tabIndex={0}
    >
      <table
        className={
          hasFilters ? `${styles.table} ${styles.withFilters}` : styles.table
        }
      >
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
          {hasFilters && (
            <tr className={styles.filters}>
              {columns.map((column) => (
                <td key={column.header}>{column.filter}</td>
              ))}
            </tr>
          )}
        </thead>
        <tbody aria-busy={busy || undefined}>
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
