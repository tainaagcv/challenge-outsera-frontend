import tableStyles from './DataTable.module.css'
import styles from './TableSkeleton.module.css'

interface TableSkeletonProps {
  /** Títulos das colunas da tabela que vai substituir. */
  headers: readonly string[]
  rows: number
  /** Legenda visível, quando a tabela real também tem (ex.: "Maximum"). */
  caption?: string
}

/**
 * Reserva o espaço de uma tabela enquanto ela carrega, com a mesma estrutura e
 * estilos do `DataTable`, para o conteúdo abaixo não se deslocar (CLS, NF-52).
 * Puramente visual: fica oculta da árvore de acessibilidade e sem foco.
 */
export function TableSkeleton({ headers, rows, caption }: TableSkeletonProps) {
  return (
    <table className={tableStyles.table} aria-hidden="true">
      {caption && <caption className={tableStyles.caption}>{caption}</caption>}
      <thead>
        <tr>
          {headers.map((header) => (
            <th key={header} scope="col">
              {header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rows }, (_, row) => (
          <tr key={row}>
            {headers.map((header) => (
              <td key={header}>
                <span className={styles.bar}>&nbsp;</span>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
